"use client"
import { useMemo } from 'react'
import { useReactTable, getCoreRowModel, flexRender, createColumnHelper } from '@tanstack/react-table'

type Row = { student: string; test: string; value: string; rating: string }

export default function ReportsPage() {
  const data = useMemo<Row[]>(
    () => [
      { student: 'Student One', test: 'BMI', value: '22.4', rating: 'Good' },
      { student: 'Student Two', test: 'Grip', value: '28', rating: 'Fair' },
    ],
    [],
  )
  const c = createColumnHelper<Row>()
  const columns = useMemo(
    () => [c.accessor('student', { header: 'Student' }), c.accessor('test', { header: 'Test' }), c.accessor('value', { header: 'Value' }), c.accessor('rating', { header: 'Rating' })],
    [c],
  )
  const table = useReactTable({ data, columns, getCoreRowModel: getCoreRowModel() })

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Class Reports</h1>
      <div className="overflow-x-auto card p-2">
        <table className="w-full text-sm">
          <thead>
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((h) => (
                  <th key={h.id} className="text-left p-2 border-b border-neutral-200 dark:border-neutral-700">
                    {flexRender(h.column.columnDef.header, h.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((r) => (
              <tr key={r.id}>
                {r.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="p-2 border-b border-neutral-200 dark:border-neutral-800">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

