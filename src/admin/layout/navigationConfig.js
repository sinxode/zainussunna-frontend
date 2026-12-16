import {
  LayoutDashboard,
  Home,
  FileText,
  BookOpen,
  Users,
  Trophy,
  Images,
  CalendarDays,
  Compass,
  FolderOpen,
  Search,
  Settings,
  History,
} from "lucide-react";

export const ADMIN_NAV_GROUPS = [
  {
    id: "workspace",
    label: "WORKSPACE",
    items: [
      {
        id: "overview",
        label: "Overview",
        path: "/admin",
        end: true,
        icon: LayoutDashboard,
        previewPath: "/",
        description: "CMS health, content summary, and recent activity",
      },
      {
        id: "homepage",
        label: "Homepage",
        path: "/admin/homepage",
        icon: Home,
        previewPath: "/",
        description: "Manage hero, metrics, about highlight, features, and homepage sections",
      },
      {
        id: "pages",
        label: "Pages",
        path: "/admin/pages",
        icon: FileText,
        previewPath: "/about",
        description: "Create, edit, preview, and publish structured content pages",
      },
      {
        id: "programs",
        label: "Programs",
        path: "/admin/programs",
        icon: BookOpen,
        previewPath: "/programs",
        description: "Manage academic tracks, curriculum, eligibility, and FAQs",
      },
      {
        id: "faculty",
        label: "Faculty",
        path: "/admin/faculty",
        icon: Users,
        previewPath: "/faculty",
        description: "Manage faculty profiles, designations, qualifications, and order",
      },
      {
        id: "achievements",
        label: "Achievements",
        path: "/admin/achievements",
        icon: Trophy,
        previewPath: "/achievements",
        description: "Highlight student milestones, awards, and featured distinctions",
      },
      {
        id: "gallery",
        label: "Gallery",
        path: "/admin/gallery",
        icon: Images,
        previewPath: "/gallery",
        description: "Curate campus photography, categories, and captions",
      },
      {
        id: "events",
        label: "Events & Announcements",
        path: "/admin/events",
        icon: CalendarDays,
        previewPath: "/",
        description: "Publish upcoming academy events, notices, and announcements",
      },
      {
        id: "navigation",
        label: "Navigation",
        path: "/admin/navigation",
        icon: Compass,
        previewPath: "/",
        description: "Organize header and footer navigation links and order",
      },
    ],
  },
  {
    id: "configuration",
    label: "CONFIGURATION",
    items: [
      {
        id: "media",
        label: "Media Library",
        path: "/admin/media",
        icon: FolderOpen,
        previewPath: "/",
        description: "Upload and organize reusable images and documents",
      },
      {
        id: "seo",
        label: "SEO Settings",
        path: "/admin/seo",
        icon: Search,
        previewPath: "/",
        description: "Configure default meta titles, descriptions, and social cards",
      },
      {
        id: "settings",
        label: "Website Settings",
        path: "/admin/settings",
        icon: Settings,
        previewPath: "/contact",
        description: "Academy identity, contact details, social links, and WhatsApp settings",
      },
      {
        id: "activity",
        label: "Activity History",
        path: "/admin/activity",
        icon: History,
        previewPath: "/",
        description: "Audit trail of administrator logins, edits, and publishing actions",
      },
    ],
  },
];

export const ALL_ADMIN_NAV_ITEMS = ADMIN_NAV_GROUPS.flatMap((group) => group.items);

export function findNavItemByPath(pathname) {
  if (pathname === "/admin" || pathname === "/admin/") {
    return ALL_ADMIN_NAV_ITEMS[0];
  }
  if (pathname.startsWith("/admin/account")) {
    return {
      id: "account",
      label: "Account & Security",
      path: "/admin/account",
      previewPath: "/",
      description: "Administrator profile and password settings",
    };
  }
  return (
    ALL_ADMIN_NAV_ITEMS.find(
      (item) => !item.end && pathname.startsWith(item.path)
    ) || ALL_ADMIN_NAV_ITEMS[0]
  );
}
