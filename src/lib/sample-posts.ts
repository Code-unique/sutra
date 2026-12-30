export type Post = {
  id: string;
  image: string;
  caption?: string;
  author: string;
  authorAvatar: string;
  className: string;
  createdAt: string;
};

export const SAMPLE_POSTS: Post[] = [
  {
    id: "1",
    image: "https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?q=80&w=800&auto=format&fit=crop",
    caption: "First draping exploration — silk + raw cotton.",
    author: "Anisha S.",
    authorAvatar: "https://i.pravatar.cc/100?img=1",
    className: "Fashion Design",
    createdAt: "2d ago",
  },
  {
    id: "2",
    image: "https://images.unsplash.com/photo-1558603668-6570496b66f8?q=80&w=800&auto=format&fit=crop",
    caption: "Dhaka weave study, handloom warp.",
    author: "Prabin T.",
    authorAvatar: "https://i.pravatar.cc/100?img=12",
    className: "Textile & Craft",
    createdAt: "4d ago",
  },
  {
    id: "3",
    image: "https://images.unsplash.com/photo-1605289355680-75fb41239154?q=80&w=800&auto=format&fit=crop",
    author: "Roshni K.",
    authorAvatar: "https://i.pravatar.cc/100?img=5",
    className: "Tailoring",
    createdAt: "1w ago",
  },
  {
    id: "4",
    image: "https://images.unsplash.com/photo-1528579656020-5e765b71b164?q=80&w=800&auto=format&fit=crop",
    caption: "Industrial zipper finish — 3 attempts in.",
    author: "Sujan M.",
    authorAvatar: "https://i.pravatar.cc/100?img=14",
    className: "Tailoring",
    createdAt: "1w ago",
  },
  {
    id: "5",
    image: "https://images.unsplash.com/photo-1604147706283-d7119b5b822c?q=80&w=800&auto=format&fit=crop",
    caption: "Final look for the Bhaktapur showcase.",
    author: "Merina G.",
    authorAvatar: "https://i.pravatar.cc/100?img=20",
    className: "Fashion Design",
    createdAt: "2w ago",
  },
  {
    id: "6",
    image: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=800&auto=format&fit=crop",
    author: "Nirjala P.",
    authorAvatar: "https://i.pravatar.cc/100?img=9",
    className: "Fashion Design",
    createdAt: "2w ago",
  },
];