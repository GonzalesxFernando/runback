export default function FilterBar({ filters, setFilters, games }) {
  const update = (key) => (e) =>
    setFilters({ ...filters, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  return (
    <div className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-end">
      <div className="flex-1">
        <label className="label" htmlFor="search">Search</label>
        <input
          id="search"
          className="input"
          placeholder="Event name or location..."
          value={filters.search}
          onChange={update("search")}
        />
      </div>
      <div>
        <label className="label" htmlFor="game">Game</label>
        <select id="game" className="input sm:w-52" value={filters.game} onChange={update("game")}>
          <option value="">All games</option>
          {games.map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="when">When</label>
        <select id="when" className="input sm:w-36" value={filters.when} onChange={update("when")}>
          <option value="upcoming">Upcoming</option>
          <option value="past">Past</option>
          <option value="all">All</option>
        </select>
      </div>
      <label className="flex items-center gap-2 pb-2 text-sm text-gray-700">
        <input type="checkbox" className="accent-blue-600" checked={filters.hideFull} onChange={update("hideFull")} />
        Hide full
      </label>
    </div>
  );
}
