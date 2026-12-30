export type LessonNode = {
  _id: string;
  title: string;
  description?: string;
  kind: "module" | "chapter" | "lesson" | "sublesson";
  youtubeId?: string;
  thumbnail?: string;
  duration?: string;
  order: number;
  children: LessonNode[];
};

export function buildTree(lessons: any[]): LessonNode[] {
  const map = new Map<string, LessonNode>();
  lessons.forEach((l) => {
    map.set(String(l._id), {
      _id: String(l._id),
      title: l.title,
      description: l.description,
      kind: l.kind ?? "lesson",
      youtubeId: l.youtubeId,
      thumbnail: l.thumbnail,
      duration: l.duration,
      order: l.order ?? 0,
      children: [],
    });
  });

  const roots: LessonNode[] = [];
  lessons.forEach((l) => {
    const node = map.get(String(l._id))!;
    const pid = l.parentId ? String(l.parentId) : null;
    if (pid && map.has(pid)) {
      map.get(pid)!.children.push(node);
    } else {
      roots.push(node);
    }
  });

  const sort = (arr: LessonNode[]) => {
    arr.sort((a, b) => a.order - b.order || a.title.localeCompare(b.title));
    arr.forEach((n) => sort(n.children));
  };
  sort(roots);
  return roots;
}

/** All leaves of the tree — these are the actual watchable YouTube lessons. */
export function flattenWatchable(nodes: LessonNode[]): LessonNode[] {
  const out: LessonNode[] = [];
  const walk = (arr: LessonNode[]) => {
    arr.forEach((n) => {
      const hasChildren = n.children.length > 0;
      if (!hasChildren && n.youtubeId) {
        out.push(n);
      } else {
        walk(n.children);
        // If a node itself has a video but also children, treat its own video as watchable AFTER children? 
        // Keep simple: only leaves with youtubeId are watchable.
        if (hasChildren && n.youtubeId && n.kind === "lesson") {
          // include the lesson itself first, then its sub-lessons
          out.push(n);
        }
      }
    });
  };
  walk(nodes);
  return out;
}