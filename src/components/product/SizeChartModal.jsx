import Dialog from '../shared/Dialog'

const ROWS = [
  { size: 'S', chest: 38, length: 26 },
  { size: 'M', chest: 40, length: 27 },
  { size: 'L', chest: 42, length: 28 },
  { size: 'XL', chest: 44, length: 29 },
]

export default function SizeChartModal({ open, onClose }) {
  if (!open) return null

  return (
    <Dialog title="Size chart" close={onClose}>
      <table className="size-chart-table">
        <thead>
          <tr>
            <th scope="col">Size</th>
            <th scope="col">Chest (in)</th>
            <th scope="col">Length (in)</th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map((r) => (
            <tr key={r.size}>
              <td>{r.size}</td>
              <td>{r.chest}</td>
              <td>{r.length}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="feature-note">Measurements are garment measurements in inches.</p>
    </Dialog>
  )
}
