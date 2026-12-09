import { Icon } from './Icon'

export type ExploreMode = 'search' | 'directions'

interface ExploreTabsProps {
  mode: ExploreMode
  onModeChange: (mode: ExploreMode) => void
}

export function ExploreTabs({ mode, onModeChange }: ExploreTabsProps) {
  return (
    <div className="explore-tabs" role="group" aria-label="Explore mode">
      <button
        type="button"
        className={`explore-tab${mode === 'search' ? ' is-active' : ''}`}
        aria-pressed={mode === 'search'}
        onClick={() => onModeChange('search')}
      >
        <Icon name="search" size={15} />
        <span>Search</span>
      </button>
      <button
        type="button"
        className={`explore-tab${mode === 'directions' ? ' is-active' : ''}`}
        aria-pressed={mode === 'directions'}
        onClick={() => onModeChange('directions')}
      >
        <Icon name="compass" size={15} />
        <span>Directions</span>
      </button>
    </div>
  )
}
