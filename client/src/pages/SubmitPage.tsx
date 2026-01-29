import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Upload, Github, Package, Info, Check,
  ChevronRight, FileCode
} from 'lucide-react';

const categories = [
  'Database', 'Developer', 'AI', 'Web', 'Files', 'Communication', 
  'Search', 'Productivity', 'Cloud', 'Security', 'Other'
];

export default function SubmitPage() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    repository: '',
    npm: '',
    category: '',
    tags: '',
    documentation: '',
    license: 'MIT',
    readme: '',
  });
  const [submitMethod, setSubmitMethod] = useState<'github' | 'npm' | 'manual'>('github');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle submission
    setStep(4); // Success state
  };

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Header */}
      <div style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-primary)' }}>
        <div className="container" style={{ paddingTop: 'var(--space-12)', paddingBottom: 'var(--space-12)' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ maxWidth: '600px' }}
          >
            <span className="overline" style={{ color: 'rgb(var(--color-primary-400))', marginBottom: 'var(--space-2)', display: 'block' }}>
              Publish
            </span>
            <h1 className="heading-1" style={{ marginBottom: 'var(--space-4)' }}>Submit Your Server</h1>
            <p className="body-lg">
              Share your MCP server with the community. Get discovered by thousands of developers.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Progress */}
      <div style={{ background: 'var(--bg-primary)', borderBottom: '1px solid var(--border-primary)' }}>
        <div className="container" style={{ paddingTop: 'var(--space-6)', paddingBottom: 'var(--space-6)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-4)' }}>
            {[
              { num: 1, label: 'Source' },
              { num: 2, label: 'Details' },
              { num: 3, label: 'Review' },
            ].map((s, i) => (
              <div key={s.num} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                  <div style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: 'var(--radius-full)',
                    background: step >= s.num ? 'var(--accent)' : 'var(--bg-tertiary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 600,
                    fontSize: 'var(--text-sm)',
                    color: step >= s.num ? 'white' : 'var(--text-tertiary)',
                    transition: 'all var(--duration-normal)'
                  }}>
                    {step > s.num ? <Check size={16} /> : s.num}
                  </div>
                  <span className={step >= s.num ? 'label' : 'caption'}>{s.label}</span>
                </div>
                {i < 2 && (
                  <div style={{ 
                    width: '60px', 
                    height: '2px', 
                    background: step > s.num ? 'var(--accent)' : 'var(--border-primary)',
                    transition: 'all var(--duration-normal)'
                  }} />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="container" style={{ paddingTop: 'var(--space-12)', paddingBottom: 'var(--space-24)', maxWidth: '720px' }}>
        {step === 1 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <h2 className="heading-3" style={{ marginBottom: 'var(--space-2)' }}>How would you like to submit?</h2>
            <p className="body-sm" style={{ marginBottom: 'var(--space-8)' }}>
              Choose the source of your MCP server
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              {[
                { 
                  id: 'github', 
                  icon: Github, 
                  title: 'Import from GitHub', 
                  desc: 'Auto-detect package info from your repository',
                  recommended: true
                },
                { 
                  id: 'npm', 
                  icon: Package, 
                  title: 'Import from npm', 
                  desc: 'Link an existing npm package'
                },
                { 
                  id: 'manual', 
                  icon: FileCode, 
                  title: 'Manual Entry', 
                  desc: 'Fill in all details manually'
                },
              ].map((method) => (
                <button
                  key={method.id}
                  onClick={() => setSubmitMethod(method.id as any)}
                  className={`card card-hover`}
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: 'var(--space-4)',
                    padding: 'var(--space-5)',
                    border: submitMethod === method.id ? '2px solid var(--accent)' : undefined,
                    background: submitMethod === method.id ? 'var(--accent-muted)' : undefined,
                    textAlign: 'left',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ 
                    width: '48px', 
                    height: '48px', 
                    borderRadius: 'var(--radius-xl)',
                    background: 'var(--bg-tertiary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    <method.icon size={24} style={{ color: submitMethod === method.id ? 'var(--accent)' : 'var(--text-secondary)' }} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                      <span className="label">{method.title}</span>
                      {method.recommended && (
                        <span className="badge badge-success" style={{ fontSize: '10px' }}>Recommended</span>
                      )}
                    </div>
                    <p className="caption">{method.desc}</p>
                  </div>
                  <ChevronRight size={20} style={{ color: 'var(--text-muted)' }} />
                </button>
              ))}
            </div>

            {submitMethod === 'github' && (
              <div style={{ marginTop: 'var(--space-8)' }}>
                <label className="label" style={{ display: 'block', marginBottom: 'var(--space-2)' }}>
                  GitHub Repository URL
                </label>
                <input
                  type="url"
                  name="repository"
                  value={formData.repository}
                  onChange={handleChange}
                  placeholder="https://github.com/username/repo"
                  className="input input-lg"
                />
                <p className="caption" style={{ marginTop: 'var(--space-2)' }}>
                  We'll automatically detect your package.json and README
                </p>
              </div>
            )}

            {submitMethod === 'npm' && (
              <div style={{ marginTop: 'var(--space-8)' }}>
                <label className="label" style={{ display: 'block', marginBottom: 'var(--space-2)' }}>
                  npm Package Name
                </label>
                <input
                  type="text"
                  name="npm"
                  value={formData.npm}
                  onChange={handleChange}
                  placeholder="@scope/package-name"
                  className="input input-lg"
                />
              </div>
            )}

            <div style={{ marginTop: 'var(--space-8)', display: 'flex', justifyContent: 'flex-end' }}>
              <button 
                onClick={() => setStep(2)} 
                className="btn btn-primary btn-lg"
                disabled={submitMethod === 'github' ? !formData.repository : submitMethod === 'npm' ? !formData.npm : false}
              >
                Continue <ChevronRight size={18} />
              </button>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <h2 className="heading-3" style={{ marginBottom: 'var(--space-2)' }}>Server Details</h2>
            <p className="body-sm" style={{ marginBottom: 'var(--space-8)' }}>
              Provide information about your MCP server
            </p>

            <form onSubmit={(e) => { e.preventDefault(); setStep(3); }} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
              {/* Name */}
              <div>
                <label className="label" style={{ display: 'block', marginBottom: 'var(--space-2)' }}>
                  Server Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="My MCP Server"
                  className="input"
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="label" style={{ display: 'block', marginBottom: 'var(--space-2)' }}>
                  Short Description *
                </label>
                <input
                  type="text"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="A brief description of what your server does"
                  className="input"
                  maxLength={160}
                  required
                />
                <p className="caption" style={{ marginTop: 'var(--space-1)', textAlign: 'right' }}>
                  {formData.description.length}/160
                </p>
              </div>

              {/* Category */}
              <div>
                <label className="label" style={{ display: 'block', marginBottom: 'var(--space-2)' }}>
                  Category *
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className="input select"
                  required
                >
                  <option value="">Select a category</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              {/* Tags */}
              <div>
                <label className="label" style={{ display: 'block', marginBottom: 'var(--space-2)' }}>
                  Tags
                </label>
                <input
                  type="text"
                  name="tags"
                  value={formData.tags}
                  onChange={handleChange}
                  placeholder="api, automation, tools (comma separated)"
                  className="input"
                />
              </div>

              {/* Documentation URL */}
              <div>
                <label className="label" style={{ display: 'block', marginBottom: 'var(--space-2)' }}>
                  Documentation URL
                </label>
                <input
                  type="url"
                  name="documentation"
                  value={formData.documentation}
                  onChange={handleChange}
                  placeholder="https://docs.example.com"
                  className="input"
                />
              </div>

              {/* License */}
              <div>
                <label className="label" style={{ display: 'block', marginBottom: 'var(--space-2)' }}>
                  License
                </label>
                <select
                  name="license"
                  value={formData.license}
                  onChange={handleChange}
                  className="input select"
                >
                  <option value="MIT">MIT</option>
                  <option value="Apache-2.0">Apache 2.0</option>
                  <option value="GPL-3.0">GPL 3.0</option>
                  <option value="BSD-3-Clause">BSD 3-Clause</option>
                  <option value="ISC">ISC</option>
                  <option value="Proprietary">Proprietary</option>
                </select>
              </div>

              {/* README */}
              <div>
                <label className="label" style={{ display: 'block', marginBottom: 'var(--space-2)' }}>
                  README / Long Description
                </label>
                <textarea
                  name="readme"
                  value={formData.readme}
                  onChange={handleChange}
                  placeholder="Detailed description of your server, features, usage examples, etc. Markdown supported."
                  className="input textarea"
                  style={{ minHeight: '200px' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'var(--space-4)' }}>
                <button type="button" onClick={() => setStep(1)} className="btn btn-ghost">
                  Back
                </button>
                <button type="submit" className="btn btn-primary btn-lg">
                  Continue <ChevronRight size={18} />
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
            <h2 className="heading-3" style={{ marginBottom: 'var(--space-2)' }}>Review & Submit</h2>
            <p className="body-sm" style={{ marginBottom: 'var(--space-8)' }}>
              Review your submission before publishing
            </p>

            <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
              <div className="card-body">
                <div style={{ display: 'flex', gap: 'var(--space-4)', marginBottom: 'var(--space-6)' }}>
                  <div style={{ 
                    width: '64px', 
                    height: '64px', 
                    borderRadius: 'var(--radius-xl)',
                    background: 'linear-gradient(135deg, rgb(var(--color-primary-600)), rgb(var(--color-accent-600)))',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0
                  }}>
                    <span style={{ color: 'white', fontWeight: 700, fontSize: 'var(--text-2xl)' }}>
                      {formData.name.charAt(0).toUpperCase() || 'M'}
                    </span>
                  </div>
                  <div>
                    <h3 className="heading-4" style={{ marginBottom: 'var(--space-1)' }}>{formData.name || 'Server Name'}</h3>
                    <p className="body-sm">{formData.description || 'No description provided'}</p>
                  </div>
                </div>

                <div className="divider" style={{ margin: 'var(--space-4) 0' }} />

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
                  <div>
                    <span className="caption">Category</span>
                    <p className="body-sm" style={{ color: 'var(--text-primary)' }}>{formData.category || 'Not selected'}</p>
                  </div>
                  <div>
                    <span className="caption">License</span>
                    <p className="body-sm" style={{ color: 'var(--text-primary)' }}>{formData.license}</p>
                  </div>
                  <div>
                    <span className="caption">Repository</span>
                    <p className="body-sm" style={{ color: 'var(--text-primary)' }}>{formData.repository || 'N/A'}</p>
                  </div>
                  <div>
                    <span className="caption">Tags</span>
                    <p className="body-sm" style={{ color: 'var(--text-primary)' }}>{formData.tags || 'None'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Guidelines */}
            <div className="card" style={{ background: 'rgb(var(--color-primary-500) / 0.1)', border: '1px solid rgb(var(--color-primary-500) / 0.3)', marginBottom: 'var(--space-6)' }}>
              <div className="card-body">
                <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'flex-start' }}>
                  <Info size={20} style={{ color: 'rgb(var(--color-primary-400))', flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <h4 className="label" style={{ marginBottom: 'var(--space-2)' }}>Submission Guidelines</h4>
                    <ul className="body-sm" style={{ paddingLeft: 'var(--space-5)', margin: 0 }}>
                      <li style={{ marginBottom: 'var(--space-1)' }}>All submissions are reviewed before being published</li>
                      <li style={{ marginBottom: 'var(--space-1)' }}>Server must follow MCP specification</li>
                      <li style={{ marginBottom: 'var(--space-1)' }}>Code should not contain malicious functionality</li>
                      <li>Review typically takes 1-3 business days</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'var(--space-4)' }}>
              <button onClick={() => setStep(2)} className="btn btn-ghost">
                Back
              </button>
              <button onClick={handleSubmit} className="btn btn-primary btn-lg">
                <Upload size={18} /> Submit for Review
              </button>
            </div>
          </motion.div>
        )}

        {step === 4 && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }} 
            animate={{ opacity: 1, scale: 1 }}
            style={{ textAlign: 'center', padding: 'var(--space-12)' }}
          >
            <div style={{ 
              width: '80px', 
              height: '80px', 
              borderRadius: 'var(--radius-full)',
              background: 'rgb(var(--color-success-500) / 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto var(--space-6)'
            }}>
              <Check size={40} style={{ color: 'rgb(var(--color-success-400))' }} />
            </div>

            <h2 className="heading-2" style={{ marginBottom: 'var(--space-4)' }}>Submitted Successfully!</h2>
            <p className="body-lg" style={{ maxWidth: '400px', margin: '0 auto var(--space-8)' }}>
              Your server has been submitted for review. We'll notify you once it's approved.
            </p>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-4)' }}>
              <a href="/dashboard" className="btn btn-primary">
                View Dashboard
              </a>
              <a href="/browse" className="btn btn-secondary">
                Browse Servers
              </a>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
