import { ROVERS, CAMERA_LABELS } from '../../utils/constants';

export function RoverFilters({ filters, onChange }) {
  const currentRover = ROVERS.find((r) => r.value === filters.rover) || ROVERS[0];

  const update = (key, value) => {
    onChange({ ...filters, [key]: value, page: '1' });
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="rounded-xl p-4 mb-6 flex flex-wrap items-end gap-4" style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)' }}>
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>Rover</label>
        <select
          value={filters.rover}
          onChange={(e) => update('rover', e.target.value)}
          className="px-3 py-2 rounded-lg text-sm bg-[var(--color-bg)]"
          style={{ border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
        >
          {ROVERS.map((r) => (
            <option key={r.value} value={r.value}>{r.label}</option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>Camera</label>
        <select
          value={filters.camera}
          onChange={(e) => update('camera', e.target.value)}
          className="px-3 py-2 rounded-lg text-sm bg-[var(--color-bg)]"
          style={{ border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
        >
          <option value="">All Cameras</option>
          {currentRover.cameras.map((cam) => (
            <option key={cam} value={cam}>{CAMERA_LABELS[cam] || cam}</option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>Sol (Mars day)</label>
        <input
          type="number"
          min="0"
          max="5000"
          placeholder="e.g. 1000"
          value={filters.sol}
          onChange={(e) => update('sol', e.target.value)}
          className="px-3 py-2 rounded-lg text-sm bg-[var(--color-bg)] w-32"
          style={{ border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>Earth Date</label>
        <input
          type="date"
          max={today}
          value={filters.earth_date}
          onChange={(e) => update('earth_date', e.target.value)}
          className="px-3 py-2 rounded-lg text-sm bg-[var(--color-bg)]"
          style={{ border: '1px solid var(--color-border)', color: 'var(--color-text)' }}
        />
      </div>

      {(filters.sol || filters.earth_date || filters.camera) && (
        <button
          onClick={() => onChange({ rover: 'curiosity', sol: '', camera: '', earth_date: '', page: '1' })}
          className="px-3 py-2 rounded-lg text-sm font-medium text-white transition-colors"
          style={{ backgroundColor: 'var(--color-text-secondary)' }}
        >
          Clear Filters
        </button>
      )}
    </div>
  );
}
