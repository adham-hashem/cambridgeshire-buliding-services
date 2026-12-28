import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import {
  mediaUrl, coverImage, defaultAlt, displayDate, displayLocation, projectPaths, requestSiteRefresh,
  type ImageMeta, type Project, type ProjectType,
} from '../lib/projects';
import { optimiseAndUpload, slugify } from '../lib/imageOptimiser';
import { CATEGORY_ORDER, SERVICES, coreServiceFor, findServiceBySlug, pathForServiceRow, servicePath, type ServiceRow } from '../data/services';
import { Edit2, Trash2, Plus, Check, Search, Filter, Eye, EyeOff, Star, MapPin, Calendar, ExternalLink, Images, Columns2 } from 'lucide-react';
import { PremiumModal } from '../components/PremiumModal';
import { ProjectShowcase } from '../components/ServiceProjects';
import { ImageUploader, type FormImage } from '../components/admin/ImageUploader';

/** Dropdown value for projects that belong to none of the services. */
const NO_SERVICE = 'none';

interface ServiceOption { slug: string; name: string; category: string; path: string }

interface FormState {
  service: string;
  type: ProjectType;
  title: string;
  description: string;
  location: string;
  published: boolean;
  short_description: string;
  category: string;
  completion_date: string;
  featured: boolean;
  seo_title: string;
  seo_description: string;
}

type Role = 'before' | 'after' | 'gallery';
type FormImages = Record<Role, FormImage[]>;

const emptyForm: FormState = {
  service: '', type: 'gallery', title: '', description: '', location: '', published: true,
  short_description: '', category: '', completion_date: '', featured: false, seo_title: '', seo_description: '',
};
const emptyImages: FormImages = { before: [], after: [], gallery: [] };

const errorText = (error: unknown) => (error instanceof Error ? error.message : (error as { message?: string })?.message) || 'Something went wrong. Please try again.';

/** Every stored file that belongs to a photo, including its smaller copies. */
const filesFor = (path: string, meta?: Record<string, ImageMeta> | null) => [path, ...(meta?.[path]?.variants || []).map((v) => v.path)];

export function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [services, setServices] = useState<ServiceOption[]>(() => SERVICES.map((s) => ({ slug: s.slug, name: s.name, category: s.category, path: servicePath(s.slug) })));
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [listError, setListError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [serviceFilter, setServiceFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [form, setForm] = useState<FormState>(emptyForm);
  const [images, setImages] = useState<FormImages>(emptyImages);
  const [featuredId, setFeaturedId] = useState<string | null>(null);
  const [saving, setSaving] = useState('');
  const [formError, setFormError] = useState('');
  const [preview, setPreview] = useState<Project | null>(null);

  useEffect(() => { loadProjects(); loadServices(); }, []);

  const loadProjects = async () => {
    const { data, error } = await supabase.from('projects').select('*').order('created_at', { ascending: false });
    if (error) setListError(`Projects could not be loaded: ${error.message}`);
    else setProjects(data as Project[]);
    setLoading(false);
  };

  // The 24 services are built in. Any extra services created in the dashboard are added to the list.
  const loadServices = async () => {
    const { data } = await supabase.from('services').select('*').order('display_order');
    const extra = ((data || []) as ServiceRow[]).filter((row) => row.slug && !coreServiceFor(row))
      .map((row) => ({ slug: row.slug!, name: row.name, category: row.category || 'Other', path: pathForServiceRow(row) }));
    if (extra.length) setServices((current) => [...current.filter((s) => !extra.some((e) => e.slug === s.slug)), ...extra]);
  };

  const update = (changes: Partial<FormState>) => setForm((current) => ({ ...current, ...changes }));
  const setRole = (role: Role) => (change: (list: FormImage[]) => FormImage[]) => setImages((current) => ({ ...current, [role]: change(current[role]) }));

  const changeType = (type: ProjectType) => {
    update({ type });
    // Nothing is lost when switching to a plain gallery: before/after photos join the gallery.
    if (type === 'gallery') setImages((c) => ({ before: [], after: [], gallery: [...c.gallery, ...c.after, ...c.before] }));
  };

  const closeForm = () => {
    Object.values(images).flat().forEach((i) => { if (i.file) URL.revokeObjectURL(i.preview); });
    setForm(emptyForm);
    setImages(emptyImages);
    setFeaturedId(null);
    setEditing(null);
    setShowForm(false);
    setFormError('');
  };

  const openNew = () => { closeForm(); setNotice(''); setShowForm(true); };

  const openEdit = (project: Project) => {
    const paths = projectPaths(project);
    const toForm = (list: string[]): FormImage[] => list.map((path) => ({ id: path, path, preview: mediaUrl(path), alt: project.image_meta?.[path]?.alt || '' }));
    setForm({
      service: project.service_slug || NO_SERVICE,
      type: project.project_type === 'before_after' || (paths.before.length > 0 && paths.after.length > 0) ? 'before_after' : 'gallery',
      title: project.title,
      description: project.description || '',
      location: project.location || '',
      published: project.status === 'published',
      short_description: project.short_description || '',
      category: project.category || '',
      // A mistyped year such as 0006 would fail the date check inside the closed "More options" panel.
      completion_date: (project.completion_date || '') >= '2000' ? project.completion_date! : '',
      featured: project.featured,
      seo_title: project.seo_title || '',
      seo_description: project.seo_description || '',
    });
    setImages({ before: toForm(paths.before), after: toForm(paths.after), gallery: toForm(paths.gallery) });
    setFeaturedId(project.cover_image_path);
    setEditing(project);
    setNotice('');
    setFormError('');
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setFormError('');
    const total = images.before.length + images.after.length + images.gallery.length;
    if (form.type === 'before_after' && (images.before.length === 0 || images.after.length === 0)) {
      setFormError('Add at least one before photo and one after photo, or choose Standard gallery.');
      return;
    }
    if (total === 0) { setFormError('Add at least one photo.'); return; }

    const service = services.find((s) => s.slug === form.service);
    const title = form.title.trim();
    const location = form.location.trim();
    const uploaded: string[] = [];
    try {
      const meta: Record<string, ImageMeta> = {};
      const pathById: Record<string, string> = {};
      const saved: Record<Role, string[]> = { before: [], after: [], gallery: [] };
      const nameFor = (role: Role) => [slugify(title), slugify(location.split(',')[0]), role === 'gallery' ? '' : role].filter((x, i, all) => x && (i === 0 || !all[0].includes(x))).join('-') || 'project';
      let done = 0;

      for (const role of ['before', 'after', 'gallery'] as Role[]) {
        for (const [index, image] of images[role].entries()) {
          done += 1;
          setSaving(`Processing photo ${done} of ${total}...`);
          let path = image.path;
          let details = path ? editing?.image_meta?.[path] : undefined;
          // New photos, and older ones saved before optimisation existed, get compressed and resized.
          let source: Blob | undefined = image.file;
          if (!source && path && !details?.w) {
            source = await fetch(image.preview).then((r) => (r.ok ? r.blob() : undefined)).catch(() => undefined);
          }
          if (source) {
            try {
              const result = await optimiseAndUpload(source, `projects/${service?.slug || 'other'}`, nameFor(role));
              uploaded.push(result.path, ...(result.meta.variants || []).map((v) => v.path));
              path = result.path;
              details = result.meta;
            } catch (error) {
              if (image.file) throw error; // an existing photo simply stays as it is
            }
          }
          const custom = image.alt.trim();
          const automatic = defaultAlt(title, displayLocation({ location }), role, index + 1, images[role].length);
          meta[path!] = { ...details, ...(custom && custom !== automatic ? { alt: custom } : { alt: undefined }) };
          saved[role].push(path!);
          pathById[image.id] = path!;
        }
      }

      setSaving('Saving project...');
      const cover = (featuredId && pathById[featuredId]) || saved.gallery[0] || saved.after[0] || saved.before[0];
      const payload = {
        title,
        description: form.description.trim(),
        location: location || null,
        status: form.published ? 'published' : 'draft',
        featured: form.featured,
        service_slug: service?.slug || null,
        service_type: service?.name || editing?.service_type || null,
        category: service?.category || form.category || null,
        project_type: form.type,
        short_description: form.short_description.trim() || null,
        completion_date: form.completion_date || null,
        cover_image_path: cover,
        gallery_paths: saved.gallery.length ? saved.gallery : null,
        before_image_paths: saved.before.length ? saved.before : null,
        after_image_paths: saved.after.length ? saved.after : null,
        before_image_path: saved.before[0] || null,
        after_image_path: saved.after[0] || null,
        image_meta: meta,
        seo_title: form.seo_title.trim() || null,
        seo_description: form.seo_description.trim() || null,
        updated_at: new Date().toISOString(),
      };

      if (editing) {
        const { data, error } = await supabase.from('projects').update(payload).eq('id', editing.id).select('id');
        if (error) throw error;
        if (!data?.length) throw new Error('This project was not updated. It may belong to a different admin account.');
        // Remove files that the project no longer uses.
        const kept = new Set([...saved.before, ...saved.after, ...saved.gallery].flatMap((p) => filesFor(p, meta)));
        const old = projectPaths(editing);
        const unused = [...old.before, ...old.after, ...old.gallery].flatMap((p) => filesFor(p, editing.image_meta)).filter((p) => !kept.has(p));
        if (unused.length) await supabase.storage.from('media').remove(unused);
      } else {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) throw new Error('Your session has expired. Please sign in again.');
        const { error } = await supabase.from('projects').insert({ ...payload, created_by: user.id });
        if (error) throw error;
      }
      if (form.published || editing?.status === 'published') requestSiteRefresh();
      setNotice(form.published ? `"${title}" is live${service ? ` on the ${service.name} page` : ' on the Projects page'}.` : `"${title}" was saved as a draft. Visitors cannot see it yet.`);
      closeForm();
      await loadProjects();
    } catch (error) {
      console.error('Failed to save project:', error);
      if (uploaded.length) await supabase.storage.from('media').remove(uploaded);
      setFormError(`The project was not saved. ${errorText(error)}`);
    } finally {
      setSaving('');
    }
  };

  const handleDelete = async (project: Project) => {
    if (!confirm(`Delete "${project.title.trim()}" and its photos? This cannot be undone.`)) return;
    setListError('');
    const { data, error } = await supabase.from('projects').delete().eq('id', project.id).select('id');
    if (error || !data?.length) {
      setListError(`The project was not deleted. ${error ? error.message : 'It may belong to a different admin account.'}`);
      return;
    }
    const paths = projectPaths(project);
    await supabase.storage.from('media').remove([...paths.before, ...paths.after, ...paths.gallery].flatMap((p) => filesFor(p, project.image_meta)));
    if (project.status === 'published') requestSiteRefresh();
    setNotice(`"${project.title.trim()}" was deleted.`);
    loadProjects();
  };

  const quickUpdate = async (project: Project, changes: Partial<Project>, message: string) => {
    setListError('');
    const { data, error } = await supabase.from('projects').update({ ...changes, updated_at: new Date().toISOString() }).eq('id', project.id).select('id');
    if (error || !data?.length) {
      setListError(`The project was not changed. ${error ? error.message : 'It may belong to a different admin account.'}`);
      return;
    }
    requestSiteRefresh();
    setNotice(message);
    loadProjects();
  };

  const filteredProjects = projects.filter((p) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = [p.title, p.description, p.location].some((x) => (x || '').toLowerCase().includes(term));
    const matchesService = serviceFilter === 'all' || (serviceFilter === NO_SERVICE ? !p.service_slug : p.service_slug === serviceFilter);
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchesSearch && matchesService && matchesStatus;
  });

  const categories = [...CATEGORY_ORDER, ...new Set(services.map((s) => s.category).filter((c) => !CATEGORY_ORDER.includes(c)))];
  const serviceOptions = categories.map((category) => {
    const list = services.filter((s) => s.category === category);
    return list.length > 0 && <optgroup key={category} label={category}>{list.map((s) => <option key={s.slug} value={s.slug}>{s.name}</option>)}</optgroup>;
  });
  const chosen = services.find((s) => s.slug === form.service);
  const label = 'block text-[#1f2937] font-semibold mb-2';
  const uploader = { featuredId, onFeature: setFeaturedId, onError: setFormError };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-12 h-12 rounded-full border-4 border-cream-100 border-t-[#b98545] animate-spin-slow" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 animate-fade-in">
        <div>
          <h1 className="text-4xl md:text-5xl font-bold text-navy-800 mb-2">Projects</h1>
          <p className="text-[#6b7280]">Choose a service, add photos, publish. The project appears on that service's page.</p>
        </div>
        <button onClick={openNew} className="btn-primary flex items-center justify-center gap-2 whitespace-nowrap">
          <Plus size={20} /> New Project
        </button>
      </div>

      {notice && <p role="status" className="bg-navy-50 border border-navy-100 text-navy-800 rounded-lg px-4 py-3 text-sm">{notice}</p>}
      {listError && <p role="alert" className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">{listError}</p>}

      <div className="flex flex-col lg:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9ca3af] w-5 h-5" />
          <input type="text" placeholder="Search projects..." aria-label="Search projects" value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)} className="input-premium pl-12" />
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center gap-2">
          <Filter className="hidden sm:block text-[#9ca3af] w-5 h-5 flex-shrink-0" />
          <select aria-label="Filter by service" value={serviceFilter} onChange={(e) => setServiceFilter(e.target.value)} className="select-premium sm:max-w-[240px]">
            <option value="all">All Services</option>
            {serviceOptions}
            <option value={NO_SERVICE}>No service page</option>
          </select>
          <select aria-label="Filter by status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="select-premium">
            <option value="all">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProjects.length === 0 ? (
          <div className="col-span-full text-center py-20 text-[#6b7280]">
            No projects found. Click "New Project" to create one.
          </div>
        ) : filteredProjects.map((project) => {
          const cover = coverImage(project);
          const paths = projectPaths(project);
          const count = paths.before.length + paths.after.length + paths.gallery.length;
          const service = services.find((s) => s.slug === project.service_slug);
          const published = project.status === 'published';
          const date = displayDate(project);
          return (
            <div key={project.id} className="glass-dark card-base border border-charcoal-200 p-6 flex flex-col">
              {cover && (
                <button type="button" onClick={() => setPreview(project)} aria-label={`Preview ${project.title}`} className="block h-40 mb-4 overflow-hidden rounded-lg">
                  <img src={cover.src} srcSet={cover.srcSet} sizes="400px" alt={cover.alt} loading="lazy" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                </button>
              )}
              <h3 className="text-lg font-bold text-[#1f2937] mb-1">{project.title}</h3>
              <p className="text-sm mb-3">
                {service
                  ? <a href={service.path} target="_blank" rel="noreferrer" className="text-[#9b6d35] hover:underline inline-flex items-center gap-1">{service.name} <ExternalLink size={12} /></a>
                  : <span className="text-[#6b7280]">No service page selected</span>}
              </p>
              <p className="text-[#6b7280] text-sm mb-4 line-clamp-2">{project.short_description || project.description}</p>
              <div className="flex flex-wrap gap-x-4 gap-y-1 mb-4 text-[#6b7280] text-xs">
                {project.location && <span className="flex items-center gap-1"><MapPin size={11} /> {displayLocation(project)}</span>}
                {date && <span className="flex items-center gap-1"><Calendar size={11} /> {date}</span>}
                <span className="flex items-center gap-1"><Images size={11} /> {count} {count === 1 ? 'photo' : 'photos'}</span>
              </div>
              <div className="flex items-center gap-2 pt-4 mt-auto border-t border-charcoal-200">
                <span className={`badge ${published ? 'badge-success' : 'badge-warning'}`}>{published ? 'Published' : 'Draft'}</span>
                <div className="flex gap-1 ml-auto">
                  <button onClick={() => quickUpdate(project, { featured: !project.featured }, project.featured ? 'Removed from featured projects.' : 'Marked as a featured project.')} className="p-2 hover:bg-cream-100 rounded-lg transition-all" title="Toggle Featured" aria-label="Toggle featured" aria-pressed={project.featured}>
                    <Star size={16} className={project.featured ? 'text-[#b98545] fill-[#b98545]' : 'text-[#9ca3af]'} />
                  </button>
                  <button onClick={() => quickUpdate(project, { status: published ? 'draft' : 'published' }, published ? 'Project unpublished.' : 'Project published.')} className="p-2 hover:bg-cream-100 rounded-lg transition-all" title={published ? 'Unpublish' : 'Publish'} aria-label={published ? 'Unpublish' : 'Publish'}>
                    {published ? <Eye size={16} className="text-[#b98545]" /> : <EyeOff size={16} className="text-[#9ca3af]" />}
                  </button>
                  <button onClick={() => openEdit(project)} className="p-2 hover:bg-cream-100 rounded-lg transition-all" title="Edit" aria-label="Edit">
                    <Edit2 size={16} className="text-[#b98545]" />
                  </button>
                  <button onClick={() => handleDelete(project)} className="p-2 hover:bg-red-100 rounded-lg transition-all" title="Delete" aria-label="Delete">
                    <Trash2 size={16} className="text-red-500" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / edit form */}
      <PremiumModal isOpen={showForm} onClose={() => { if (!saving) closeForm(); }} title={editing ? 'Edit Project' : 'New Project'} size="lg">
        <form onSubmit={handleSubmit} className="space-y-7">
          <div>
            <label htmlFor="project-service" className={label}>Service *</label>
            <select id="project-service" value={form.service} onChange={(e) => update({ service: e.target.value })} className="select-premium w-full" required>
              <option value="">Choose the service page for this project</option>
              {serviceOptions}
              <option value={NO_SERVICE}>None of these (show on the Projects page only)</option>
            </select>
            {chosen && <p className="text-[#6b7280] text-sm mt-2">Will appear on {chosen.path}</p>}
          </div>

          <div>
            <label htmlFor="project-title" className={label}>Project Name *</label>
            <input id="project-title" type="text" value={form.title} onChange={(e) => update({ title: e.target.value })} className="input-premium" placeholder="e.g. Family bathroom renovation" required />
          </div>
          <div>
            <label htmlFor="project-description" className={label}>Description *</label>
            <textarea id="project-description" value={form.description} onChange={(e) => update({ description: e.target.value })} className="textarea-premium h-32" placeholder="What did the customer need, and what did you do?" required />
          </div>
          <div>
            <label htmlFor="project-location" className={label}>Location <span className="font-normal text-[#6b7280]">(optional)</span></label>
            <input id="project-location" type="text" value={form.location} onChange={(e) => update({ location: e.target.value })} className="input-premium" placeholder="Town only, e.g. Ely" />
          </div>

          <div role="radiogroup" aria-label="Type of project">
            <p className={label}>Type of project</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {([
                { type: 'gallery', icon: Images, name: 'Standard gallery', text: 'Photos of the finished work.' },
                { type: 'before_after', icon: Columns2, name: 'Before and after', text: 'Visitors can slide between the two.' },
              ] as const).map((option) => (
                <button
                  key={option.type} type="button" role="radio" aria-checked={form.type === option.type} onClick={() => { if (form.type !== option.type) changeType(option.type); }}
                  className={`flex items-start gap-3 text-left rounded-lg border p-4 transition-all ${form.type === option.type ? 'border-navy-800 bg-navy-50' : 'border-charcoal-200 hover:border-navy-300'}`}
                >
                  <option.icon size={20} className="text-navy-800 shrink-0 mt-0.5" />
                  <span><span className="block font-semibold text-[#1f2937]">{option.name}</span><span className="block text-sm text-[#6b7280]">{option.text}</span></span>
                </button>
              ))}
            </div>
          </div>

          {form.type === 'before_after' && (
            <>
              <ImageUploader label="Before photos *" hint="The first before photo is paired with the first after photo, and so on." images={images.before} onChange={setRole('before')} {...uploader} />
              <ImageUploader label="After photos *" images={images.after} onChange={setRole('after')} {...uploader} />
            </>
          )}
          <ImageUploader
            label={form.type === 'before_after' ? 'Extra project photos (optional)' : 'Project photos *'}
            hint="Drag photos or use the arrows to change their order. The star picks the featured photo."
            images={images.gallery} onChange={setRole('gallery')} {...uploader}
          />

          <details className="rounded-lg border border-charcoal-200 p-4">
            <summary className="font-semibold text-[#1f2937] cursor-pointer">More options</summary>
            <div className="space-y-5 pt-5">
              <div>
                <label htmlFor="project-short" className={label}>Short summary</label>
                <input id="project-short" type="text" value={form.short_description} onChange={(e) => update({ short_description: e.target.value })} className="input-premium" placeholder="Shown on project cards" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="project-date" className={label}>Completion date</label>
                  <input id="project-date" type="date" min="2000-01-01" value={form.completion_date} onChange={(e) => update({ completion_date: e.target.value })} className="input-premium" />
                </div>
                {form.service === NO_SERVICE && (
                  <div>
                    <label htmlFor="project-category" className={label}>Category</label>
                    <select id="project-category" value={form.category} onChange={(e) => update({ category: e.target.value })} className="select-premium w-full">
                      <option value="">Select category</option>
                      {CATEGORY_ORDER.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                    </select>
                  </div>
                )}
              </div>
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={form.featured} onChange={(e) => update({ featured: e.target.checked })} className="w-5 h-5 rounded accent-[#b98545]" />
                <span className="text-[#1f2937]">Featured project (listed first on the service page)</span>
              </label>
            </div>
          </details>

          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" checked={form.published} onChange={(e) => update({ published: e.target.checked })} className="w-5 h-5 rounded accent-[#b98545]" />
            <span className="text-[#1f2937] font-semibold">Publish on the website</span>
          </label>

          {formError && <p role="alert" className="bg-red-50 border border-red-200 text-red-700 rounded-lg px-4 py-3 text-sm">{formError}</p>}

          <div className="flex flex-col sm:flex-row gap-4 pt-6 border-t border-charcoal-200">
            <button type="submit" disabled={!!saving} className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-wait">
              {saving || <><Check size={20} /> {form.published ? 'Save and Publish' : 'Save Draft'}</>}
            </button>
            <button type="button" onClick={closeForm} disabled={!!saving} className="btn-secondary flex-1 disabled:opacity-60">Cancel</button>
          </div>
        </form>
      </PremiumModal>

      <PremiumModal isOpen={!!preview} onClose={() => setPreview(null)} title={preview ? findServiceBySlug(preview.service_slug)?.name || 'Project preview' : ''} size="lg">
        {preview && <ProjectShowcase project={preview} />}
      </PremiumModal>
    </div>
  );
}
