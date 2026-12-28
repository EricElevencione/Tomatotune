import React from 'react'

type Level = 0 | 1 | 2 | 3 | 4

const statusColors = {
  red: 'bg-red-200',
  green: 'bg-green-200',
  blue: 'bg-blue-200'
}

const status = 'red'

// Hardcoded 4 rows x 7 columns = 28 squares
const GRID_LEVELS: Level[] = [
  0, 1, 2, 0, 3, 4, 1, 2, 2, 1, 0, 0, 3, 4, 4, 3, 2, 1, 1, 0, 2, 1, 0, 3, 4, 2, 1, 0
]

export const ContributionGrid: React.FC = () => {
  return (
    <div className={statusColors[status]} role="grid" aria-label="Activity levels">
      {GRID_LEVELS.map((level, index) => (
        <div
          key={index}
          className={`grid-square level-${level}`}
          title={`Square ${index + 1}: Level ${level}`}
        />
      ))}
    </div>
  )
}
