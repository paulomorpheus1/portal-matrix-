import type { MemoryEntry } from "./types"

export class JarvisMemory {
  private entries: MemoryEntry[] = []
  private maxEntries = 5000

  record(entry: Omit<MemoryEntry, "id" | "timestamp">): void {
    this.entries.push({
      id: `mem_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      timestamp: Date.now(),
      ...entry,
    })

    if (this.entries.length > this.maxEntries) {
      this.entries = this.entries.slice(-this.maxEntries)
    }
  }

  getByType(type: MemoryEntry["type"]): MemoryEntry[] {
    return this.entries.filter((e) => e.type === type)
  }

  getByTag(tag: string): MemoryEntry[] {
    return this.entries.filter((e) => e.tags.includes(tag))
  }

  getRecent(count = 10): MemoryEntry[] {
    return this.entries.slice(-count).reverse()
  }

  search(query: string): MemoryEntry[] {
    const q = query.toLowerCase()
    return this.entries.filter(
      (e) =>
        JSON.stringify(e.data).toLowerCase().includes(q) ||
        e.tags.some((t) => t.toLowerCase().includes(q))
    )
  }

  getAll(): MemoryEntry[] {
    return [...this.entries]
  }

  getStats(): { total: number; byType: Record<string, number>; topTags: string[] } {
    const byType: Record<string, number> = {}
    const tagCount = new Map<string, number>()

    for (const entry of this.entries) {
      byType[entry.type] = (byType[entry.type] || 0) + 1
      for (const tag of entry.tags) {
        tagCount.set(tag, (tagCount.get(tag) || 0) + 1)
      }
    }

    const topTags = [...tagCount.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([tag]) => tag)

    return { total: this.entries.length, byType, topTags }
  }

  clear(): void {
    this.entries = []
  }

  toJSON(): string {
    return JSON.stringify(this.entries, null, 2)
  }

  static fromJSON(json: string): JarvisMemory {
    const memory = new JarvisMemory()
    memory.entries = JSON.parse(json)
    return memory
  }
}
