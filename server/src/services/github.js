const axios = require('axios');
const logger = require('../utils/logger');

const GITHUB_API = 'https://api.github.com';
const GITHUB_RAW = 'https://raw.githubusercontent.com';

/**
 * GitHub Service - Fetch MCP server metadata from repositories
 */
class GitHubService {
  constructor(token = process.env.GITHUB_TOKEN) {
    this.token = token;
    this.headers = token ? {
      'Authorization': `token ${token}`,
      'Accept': 'application/vnd.github.v3+json'
    } : {
      'Accept': 'application/vnd.github.v3+json'
    };
  }

  /**
   * Parse GitHub URL to extract owner and repo
   */
  parseGitHubUrl(url) {
    const patterns = [
      /github\.com\/([^\/]+)\/([^\/]+)/,
      /github\.com\/([^\/]+)\/([^\/]+)\/tree\/[^\/]+\/(.+)/
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) {
        return {
          owner: match[1],
          repo: match[2].replace('.git', ''),
          path: match[3] || null
        };
      }
    }
    return null;
  }

  /**
   * Fetch repository metadata
   */
  async getRepoMetadata(owner, repo) {
    try {
      const response = await axios.get(`${GITHUB_API}/repos/${owner}/${repo}`, {
        headers: this.headers
      });

      return {
        name: response.data.name,
        fullName: response.data.full_name,
        description: response.data.description,
        stars: response.data.stargazers_count,
        forks: response.data.forks_count,
        watchers: response.data.subscribers_count,
        language: response.data.language,
        license: response.data.license?.spdx_id || null,
        topics: response.data.topics || [],
        homepage: response.data.homepage,
        defaultBranch: response.data.default_branch,
        createdAt: response.data.created_at,
        updatedAt: response.data.updated_at,
        pushedAt: response.data.pushed_at
      };
    } catch (error) {
      logger.error(`Failed to fetch repo metadata: ${owner}/${repo}`, error.message);
      throw new Error(`Failed to fetch repository: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Fetch package.json from repository
   */
  async getPackageJson(owner, repo, branch = 'main', path = '') {
    const paths = path 
      ? [`${path}/package.json`]
      : ['package.json', 'src/package.json'];

    for (const pkgPath of paths) {
      try {
        const response = await axios.get(
          `${GITHUB_RAW}/${owner}/${repo}/${branch}/${pkgPath}`,
          { headers: this.headers }
        );
        return response.data;
      } catch {
        continue;
      }
    }

    // Try 'master' branch if 'main' failed
    if (branch === 'main') {
      return this.getPackageJson(owner, repo, 'master', path);
    }

    return null;
  }

  /**
   * Fetch README content
   */
  async getReadme(owner, repo, branch = 'main', path = '') {
    const readmeFiles = ['README.md', 'readme.md', 'Readme.md', 'README'];
    const basePath = path ? `${path}/` : '';

    for (const readme of readmeFiles) {
      try {
        const response = await axios.get(
          `${GITHUB_RAW}/${owner}/${repo}/${branch}/${basePath}${readme}`,
          { headers: this.headers }
        );
        return {
          content: response.data,
          filename: readme
        };
      } catch {
        continue;
      }
    }

    // Try 'master' branch
    if (branch === 'main') {
      return this.getReadme(owner, repo, 'master', path);
    }

    return null;
  }

  /**
   * Extract MCP server info from README
   */
  extractMcpInfo(readmeContent) {
    const info = {
      installCommand: null,
      configExample: null,
      capabilities: [],
      description: null
    };

    // Extract install command (common patterns)
    const installPatterns = [
      /```(?:bash|sh|shell)?\n(npx[^\n]+mcp[^\n]+)\n```/i,
      /```(?:bash|sh|shell)?\n(npm install[^\n]+)\n```/i,
      /Installation[:\s]*\n+```[^\n]*\n([^\n]+)\n```/i
    ];

    for (const pattern of installPatterns) {
      const match = readmeContent.match(pattern);
      if (match) {
        info.installCommand = match[1].trim();
        break;
      }
    }

    // Extract config example (JSON block with mcpServers)
    const configPattern = /```json\n(\{[\s\S]*?"mcpServers"[\s\S]*?\})\n```/;
    const configMatch = readmeContent.match(configPattern);
    if (configMatch) {
      info.configExample = configMatch[1];
    }

    // Extract capabilities
    if (/tools?/i.test(readmeContent)) info.capabilities.push('tools');
    if (/resources?/i.test(readmeContent)) info.capabilities.push('resources');
    if (/prompts?/i.test(readmeContent)) info.capabilities.push('prompts');

    // Extract first paragraph as description
    const descMatch = readmeContent.match(/^#[^\n]+\n+([^\n#]+)/);
    if (descMatch) {
      info.description = descMatch[1].trim().slice(0, 500);
    }

    return info;
  }

  /**
   * Import server metadata from GitHub URL
   */
  async importFromGitHub(githubUrl) {
    const parsed = this.parseGitHubUrl(githubUrl);
    if (!parsed) {
      throw new Error('Invalid GitHub URL');
    }

    const { owner, repo, path } = parsed;

    // Fetch repository metadata
    const repoMeta = await this.getRepoMetadata(owner, repo);

    // Fetch package.json
    const packageJson = await this.getPackageJson(owner, repo, repoMeta.defaultBranch, path);

    // Fetch README
    const readme = await this.getReadme(owner, repo, repoMeta.defaultBranch, path);
    const mcpInfo = readme ? this.extractMcpInfo(readme.content) : {};

    // Build server metadata
    const serverMetadata = {
      name: packageJson?.name?.replace('@modelcontextprotocol/server-', '')
        || path?.split('/').pop()
        || repo,
      displayName: this.formatDisplayName(
        packageJson?.name?.replace('@modelcontextprotocol/server-', '') || repo
      ),
      description: mcpInfo.description || packageJson?.description || repoMeta.description || '',
      shortDescription: (packageJson?.description || repoMeta.description || '').slice(0, 200),
      githubUrl,
      npmPackage: packageJson?.name || null,
      version: packageJson?.version || '1.0.0',
      license: packageJson?.license || repoMeta.license || 'MIT',
      installCommand: mcpInfo.installCommand || (packageJson?.name ? `npx -y ${packageJson.name}` : null),
      configExample: mcpInfo.configExample || null,
      capabilities: mcpInfo.capabilities.length > 0 ? mcpInfo.capabilities : ['tools'],
      tags: this.extractTags(repoMeta, packageJson),
      stats: {
        stars: repoMeta.stars,
        forks: repoMeta.forks
      },
      repository: {
        owner,
        repo,
        path,
        branch: repoMeta.defaultBranch,
        language: repoMeta.language,
        topics: repoMeta.topics,
        updatedAt: repoMeta.pushedAt
      }
    };

    logger.info(`Imported server metadata from GitHub: ${owner}/${repo}`);

    return serverMetadata;
  }

  /**
   * Format display name from package/repo name
   */
  formatDisplayName(name) {
    return name
      .replace(/[-_]/g, ' ')
      .replace(/\b\w/g, c => c.toUpperCase())
      .replace(/Mcp/i, 'MCP');
  }

  /**
   * Extract tags from repo metadata
   */
  extractTags(repoMeta, packageJson) {
    const tags = new Set();

    // From GitHub topics
    (repoMeta.topics || []).forEach(t => tags.add(t.toLowerCase()));

    // From package.json keywords
    (packageJson?.keywords || []).forEach(k => tags.add(k.toLowerCase()));

    // From language
    if (repoMeta.language) {
      tags.add(repoMeta.language.toLowerCase());
    }

    // Ensure 'mcp' tag
    tags.add('mcp');

    return Array.from(tags).slice(0, 10);
  }

  /**
   * Search GitHub for MCP servers
   */
  async searchMcpServers(query = '', page = 1, perPage = 10) {
    try {
      const searchQuery = `${query} mcp server in:name,description,readme`;
      const response = await axios.get(`${GITHUB_API}/search/repositories`, {
        headers: this.headers,
        params: {
          q: searchQuery,
          sort: 'stars',
          order: 'desc',
          page,
          per_page: perPage
        }
      });

      return {
        total: response.data.total_count,
        items: response.data.items.map(item => ({
          fullName: item.full_name,
          name: item.name,
          description: item.description,
          url: item.html_url,
          stars: item.stargazers_count,
          language: item.language,
          updatedAt: item.updated_at
        }))
      };
    } catch (error) {
      logger.error('GitHub search failed:', error.message);
      throw new Error(`GitHub search failed: ${error.message}`);
    }
  }
}

module.exports = new GitHubService();
