// Receives the normalized selection also used by the visible archive.
export function journalIndexPath(filter: string, page: number) {
    const query = new URLSearchParams()
    if (filter !== 'all') query.set('rubrique', filter)
    if (page > 1) query.set('page', String(page))
    return `/le-journal${query.size ? `?${query}` : ''}`
}
