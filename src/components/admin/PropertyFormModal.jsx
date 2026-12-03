import { useEffect, useState } from 'react';
import { X, Upload, Trash2, Plus, Image as ImageIcon, Layers } from 'lucide-react';
import { api } from '../../lib/api';

const EMPTY_FORM = {
  project_name: '',
  location: '',
  address: '',
  description: '',
  total_land_area: '',
  plot_sizes: '',
  price_per_sq_yd: '',
  total_price: '',
  amenities: '',
  nearby_facilities: '',
  approval_details: '',
  google_maps_url: '',
  contact_phone: '+919393042678',
  contact_whatsapp: '919393042678',
  contact_email: 'sales@prudhviinfra.com',
  status: 'Available',
  is_featured: false,
};

export default function PropertyFormModal({ isOpen, onClose, editingProperty, onSaved }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [plots, setPlots] = useState([]);
  const [quickPlotInput, setQuickPlotInput] = useState('');
  const [quickPlotSize, setQuickPlotSize] = useState('200');
  const [quickPlotFacing, setQuickPlotFacing] = useState('East');

  const [galleryFiles, setGalleryFiles] = useState([]);
  const [layoutFiles, setLayoutFiles] = useState([]);
  const [existingImages, setExistingImages] = useState([]);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setGalleryFiles([]);
    setLayoutFiles([]);
    setQuickPlotInput('');

    if (editingProperty) {
      setForm({
        project_name: editingProperty.project_name || '',
        location: editingProperty.location || '',
        address: editingProperty.address || '',
        description: editingProperty.description || '',
        total_land_area: editingProperty.total_land_area || '',
        plot_sizes: editingProperty.plot_sizes || '',
        price_per_sq_yd: String(editingProperty.price_per_sq_yd || ''),
        total_price: String(editingProperty.total_price || ''),
        amenities: (editingProperty.amenities || []).join('\n'),
        nearby_facilities: (editingProperty.nearby_facilities || []).join('\n'),
        approval_details: editingProperty.approval_details || '',
        google_maps_url: editingProperty.google_maps_url || '',
        contact_phone: editingProperty.contact_phone || '+919393042678',
        contact_whatsapp: editingProperty.contact_whatsapp || '919393042678',
        contact_email: editingProperty.contact_email || 'sales@prudhviinfra.com',
        status: editingProperty.status || 'Available',
        is_featured: Boolean(editingProperty.is_featured),
      });
      setPlots(editingProperty.plots || []);
      setExistingImages(editingProperty.images || []);
    } else {
      setForm(EMPTY_FORM);
      setPlots([
        { plot_number: '101', plot_size: 200, facing: 'East', status: 'Available' },
        { plot_number: '102', plot_size: 200, facing: 'North', status: 'Available' },
      ]);
      setExistingImages([]);
    }
  }, [isOpen, editingProperty]);

  if (!isOpen) return null;

  const handleAddQuickPlots = () => {
    const nums = quickPlotInput
      .split(/[\s,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (nums.length === 0) return;

    const existingNums = new Set(plots.map((p) => p.plot_number));
    const additions = nums
      .filter((n) => !existingNums.has(n))
      .map((n) => ({
        plot_number: n,
        plot_size: Number(quickPlotSize) || 200,
        facing: quickPlotFacing || 'East',
        status: 'Available',
      }));
    setPlots([...plots, ...additions]);
    setQuickPlotInput('');
  };

  const handlePlotChange = (idx, field, val) => {
    setPlots((prev) =>
      prev.map((p, i) => (i === idx ? { ...p, [field]: field === 'plot_size' ? Number(val) : val } : p))
    );
  };

  const handleRemovePlot = (idx) => {
    setPlots((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleDeleteExistingImage = async (imageId) => {
    try {
      await api.deleteImage(imageId);
      setExistingImages((prev) => prev.filter((img) => img.id !== imageId));
    } catch (err) {
      setError(err.message || 'Could not remove image.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        fd.append(k, String(v));
      });
      fd.append('plots', JSON.stringify(plots));

      for (const file of galleryFiles) {
        fd.append('galleryImages', file);
      }
      for (const file of layoutFiles) {
        fd.append('layoutImages', file);
      }

      const res = editingProperty
        ? await api.updateProperty(editingProperty.id, fd)
        : await api.createProperty(fd);

      onSaved?.(res.property);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save property.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-navy-950/80 p-4 backdrop-blur-sm">
      <div className="my-6 w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between bg-navy-900 px-6 py-4 text-white">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-gold-400">
              Prudhvi Infra Inventory
            </p>
            <h2 className="font-display text-2xl font-bold">
              {editingProperty ? `Edit: ${editingProperty.project_name}` : 'Add New Property'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 p-6">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          {/* Basic Info */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600">
                Project Name *
              </label>
              <input
                type="text"
                required
                value={form.project_name}
                onChange={(e) => setForm({ ...form, project_name: e.target.value })}
                placeholder="e.g. Prudhvi Lakeview Enclave"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-navy-700"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600">
                Property Location *
              </label>
              <input
                type="text"
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="e.g. Shamshabad, Hyderabad"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-navy-700"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600">
              Complete Address *
            </label>
            <input
              type="text"
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Survey numbers, road name, landmark, city, pincode"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-navy-700"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600">
              Property Description *
            </label>
            <textarea
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe the layout, roads, investment advantages, and surrounding infrastructure..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-navy-700"
            />
          </div>

          {/* Area, Sizes, Pricing, Status */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600">
                Total Land Area *
              </label>
              <input
                type="text"
                required
                value={form.total_land_area}
                onChange={(e) => setForm({ ...form, total_land_area: e.target.value })}
                placeholder="e.g. 12 Acres (36,000 Sq. Yds)"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-navy-700"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600">
                Plot Sizes *
              </label>
              <input
                type="text"
                required
                value={form.plot_sizes}
                onChange={(e) => setForm({ ...form, plot_sizes: e.target.value })}
                placeholder="e.g. 167 - 300 Sq. Yards"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-navy-700"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600">
                Price / Sq. Yard (₹) *
              </label>
              <input
                type="number"
                required
                min="1"
                value={form.price_per_sq_yd}
                onChange={(e) => setForm({ ...form, price_per_sq_yd: e.target.value })}
                placeholder="22000"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-navy-700"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600">
                Starting Total Price (₹) *
              </label>
              <input
                type="number"
                required
                min="1"
                value={form.total_price}
                onChange={(e) => setForm({ ...form, total_price: e.target.value })}
                placeholder="4400000"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-navy-700"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600">
                Availability Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-navy-700"
              >
                <option value="Available">Available</option>
                <option value="Reserved">Reserved</option>
                <option value="Sold">Sold</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600">
                Approval Details
              </label>
              <input
                type="text"
                value={form.approval_details}
                onChange={(e) => setForm({ ...form, approval_details: e.target.value })}
                placeholder="e.g. HMDA / DTCP / RERA No."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-navy-700"
              />
            </div>
            <div className="flex items-end pb-2.5">
              <label className="flex cursor-pointer items-center gap-2.5 text-sm font-semibold text-navy-900">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-navy-900"
                />
                Feature on Homepage
              </label>
            </div>
          </div>

          {/* Plot Numbers & Individual Status Manager */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-navy-900">
                  Plot Numbers & Unit Availability
                </h3>
                <p className="text-[11px] text-slate-500">
                  Add comma-separated plot numbers (e.g. 101, 102, 103) and set size, facing & status.
                </p>
              </div>
            </div>

            <div className="mb-4 flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={quickPlotInput}
                onChange={(e) => setQuickPlotInput(e.target.value)}
                placeholder="Plot numbers: 301, 302, 303"
                className="min-w-[200px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs outline-none focus:border-navy-700"
              />
              <input
                type="number"
                value={quickPlotSize}
                onChange={(e) => setQuickPlotSize(e.target.value)}
                placeholder="Sq. Yds"
                className="w-24 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs outline-none"
              />
              <select
                value={quickPlotFacing}
                onChange={(e) => setQuickPlotFacing(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs outline-none"
              >
                <option value="East">East</option>
                <option value="North">North</option>
                <option value="North-East">North-East</option>
                <option value="West">West</option>
                <option value="South">South</option>
              </select>
              <button
                type="button"
                onClick={handleAddQuickPlots}
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-navy-900 px-3.5 py-2 text-xs font-bold text-white hover:bg-navy-800"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Plots
              </button>
            </div>

            {plots.length > 0 && (
              <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
                {plots.map((pl, idx) => (
                  <div
                    key={`${pl.plot_number}-${idx}`}
                    className="grid grid-cols-12 items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                  >
                    <input
                      type="text"
                      value={pl.plot_number}
                      onChange={(e) => handlePlotChange(idx, 'plot_number', e.target.value)}
                      className="col-span-3 rounded border border-slate-200 px-2 py-1 font-semibold"
                      placeholder="Plot #"
                    />
                    <input
                      type="number"
                      value={pl.plot_size}
                      onChange={(e) => handlePlotChange(idx, 'plot_size', e.target.value)}
                      className="col-span-3 rounded border border-slate-200 px-2 py-1"
                      placeholder="Sq. Yds"
                    />
                    <select
                      value={pl.facing}
                      onChange={(e) => handlePlotChange(idx, 'facing', e.target.value)}
                      className="col-span-2 rounded border border-slate-200 bg-white px-1.5 py-1"
                    >
                      <option value="East">East</option>
                      <option value="North">North</option>
                      <option value="North-East">North-East</option>
                      <option value="West">West</option>
                      <option value="South">South</option>
                    </select>
                    <select
                      value={pl.status}
                      onChange={(e) => handlePlotChange(idx, 'status', e.target.value)}
                      className="col-span-3 rounded border border-slate-200 bg-white px-1.5 py-1 font-semibold"
                    >
                      <option value="Available">Available</option>
                      <option value="Reserved">Reserved</option>
                      <option value="Sold">Sold</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => handleRemovePlot(idx)}
                      className="col-span-1 flex justify-center text-rose-500 hover:text-rose-700"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Amenities & Nearby Facilities */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600">
                Amenities (One per line or comma-separated)
              </label>
              <textarea
                rows={3}
                value={form.amenities}
                onChange={(e) => setForm({ ...form, amenities: e.target.value })}
                placeholder={'40ft Blacktop Roads\n24/7 Gated Security\nLandscaped Park'}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-700"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600">
                Nearby Facilities (One per line or comma-separated)
              </label>
              <textarea
                rows={3}
                value={form.nearby_facilities}
                onChange={(e) => setForm({ ...form, nearby_facilities: e.target.value })}
                placeholder={'10 mins to Outer Ring Road\n15 mins to Airport'}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm outline-none focus:border-navy-700"
              />
            </div>
          </div>

          {/* Map & Contact */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600">
                Google Maps Location / Embed Link
              </label>
              <input
                type="text"
                value={form.google_maps_url}
                onChange={(e) => setForm({ ...form, google_maps_url: e.target.value })}
                placeholder="Location query, coordinates, or Google Maps URL"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-navy-700"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600">
                  Contact Phone *
                </label>
                <input
                  type="tel"
                  required
                  value={form.contact_phone}
                  onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-navy-700"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-600">
                  WhatsApp Number
                </label>
                <input
                  type="tel"
                  value={form.contact_whatsapp}
                  onChange={(e) => setForm({ ...form, contact_whatsapp: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-navy-700"
                />
              </div>
            </div>
          </div>

          {/* Image Uploads */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
              <label className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-navy-900">
                <ImageIcon className="h-4 w-4 text-gold-600" />
                Upload Property Photos (Multiple)
              </label>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-navy-900 hover:bg-slate-100">
                <Upload className="h-4 w-4 text-gold-600" />
                Choose Gallery Images
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => setGalleryFiles(Array.from(e.target.files || []))}
                  className="hidden"
                />
              </label>
              {galleryFiles.length > 0 && (
                <p className="mt-2 text-xs font-medium text-emerald-700">
                  {galleryFiles.length} new gallery photo(s) ready to upload
                </p>
              )}
            </div>

            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
              <label className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-navy-900">
                <Layers className="h-4 w-4 text-gold-600" />
                Upload Plot Layout / Site Plan Images
              </label>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-navy-900 hover:bg-slate-100">
                <Upload className="h-4 w-4 text-gold-600" />
                Choose Layout Plans
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={(e) => setLayoutFiles(Array.from(e.target.files || []))}
                  className="hidden"
                />
              </label>
              {layoutFiles.length > 0 && (
                <p className="mt-2 text-xs font-medium text-emerald-700">
                  {layoutFiles.length} new layout image(s) ready to upload
                </p>
              )}
            </div>
          </div>

          {/* Existing Images Management when editing */}
          {existingImages.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-600">
                Existing Uploaded Images (Click trash to remove)
              </p>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                {existingImages.map((img) => (
                  <div
                    key={img.id}
                    className="group relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100"
                  >
                    <img
                      src={img.image_url}
                      alt={img.caption || 'Property'}
                      className="h-20 w-full object-cover"
                    />
                    <span className="absolute bottom-1 left-1 rounded bg-navy-950/75 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                      {img.image_type}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteExistingImage(img.id)}
                      title="Remove image"
                      className="absolute right-1 top-1 cursor-pointer rounded-full bg-rose-600 p-1 text-white shadow hover:bg-rose-700"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="cursor-pointer rounded-xl bg-gold-500 px-6 py-2.5 text-sm font-bold uppercase tracking-wider text-navy-950 shadow-md transition hover:bg-gold-400 disabled:opacity-60"
            >
              {saving
                ? 'Saving...'
                : editingProperty
                  ? 'Save Property Changes'
                  : 'Publish Property'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
