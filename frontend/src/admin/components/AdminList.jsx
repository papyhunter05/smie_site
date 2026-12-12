import styles from './AdminList.module.css'

export default function AdminList({
  label,
  columns,
  items,
  getItemKey,
  renderRow,
  className = '',
  tableClassName = '',
}) {
  return (
    <section className={`${styles.wrapper} ${className}`} aria-label={label}>
      <table className={`${styles.table} ${tableClassName}`}>
        <thead>
          <tr>
            {columns.map(({ key, label: columnLabel }) => (
              <th key={key} scope="col">
                {columnLabel}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((item) => renderRow(item, getItemKey(item)))}
        </tbody>
      </table>
    </section>
  )
}
