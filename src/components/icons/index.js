/**
 * BizzMoney icons — one named export per icon.
 *
 * Rules:
 * - name: Icon + PascalCase (IconWallet)
 * - color: currentColor only, so icons follow the theme / parent text color
 * - size: `size` prop (default 20); viewBox is always 0 0 24 24
 * - decorative by default (aria-hidden); pass `title` for a meaningful icon
 * - brand logos (Meta, Google, Shopify…) live in ./brands with their own colors
 *
 * New icons: export from Figma as a single-color 24×24 SVG, paste the paths
 * into `createIcon`, and check this file first so nothing is duplicated.
 */

function createIcon(name, paths) {
  function Icon({ size = 20, title, ...props }) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden={title ? undefined : true}
        role={title ? "img" : undefined}
        focusable="false"
        {...props}
      >
        {title && <title>{title}</title>}
        {paths}
      </svg>
    );
  }
  Icon.displayName = name;
  return Icon;
}

export const IconDashboard = createIcon(
  "IconDashboard",
  <>
    <rect x="3" y="3" width="7.5" height="9" rx="2" />
    <rect x="13.5" y="3" width="7.5" height="5" rx="2" />
    <rect x="13.5" y="11" width="7.5" height="10" rx="2" />
    <rect x="3" y="15" width="7.5" height="6" rx="2" />
  </>,
);

export const IconWallet = createIcon(
  "IconWallet",
  <>
    <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18a2 2 0 0 1 2 2v1" />
    <rect x="3" y="7.5" width="18" height="12.5" rx="2.5" />
    <path d="M16 13.75h2" />
  </>,
);

export const IconCard = createIcon(
  "IconCard",
  <>
    <rect x="2.5" y="5" width="19" height="14" rx="2.5" />
    <path d="M2.5 10h19" />
    <path d="M6.5 15h3" />
  </>,
);

export const IconTransactions = createIcon(
  "IconTransactions",
  <>
    <path d="M4 8h14l-3.5-3.5" />
    <path d="M20 16H6l3.5 3.5" />
  </>,
);

export const IconBell = createIcon(
  "IconBell",
  <>
    <path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15Z" />
    <path d="M10 20.5a2 2 0 0 0 4 0" />
  </>,
);

export const IconSearch = createIcon(
  "IconSearch",
  <>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m20 20-4.2-4.2" />
  </>,
);

export const IconPlus = createIcon("IconPlus", <path d="M12 5v14M5 12h14" />);

export const IconArrowUpRight = createIcon("IconArrowUpRight", <path d="M7 17 17 7M8 7h9v9" />);

export const IconCheck = createIcon("IconCheck", <path d="m5 12.5 4.5 4.5L19 7.5" />);

export const IconClose = createIcon("IconClose", <path d="M6 6l12 12M18 6 6 18" />);

export const IconChevronRight = createIcon("IconChevronRight", <path d="m9 6 6 6-6 6" />);

export const IconChevronDown = createIcon("IconChevronDown", <path d="m6 9 6 6 6-6" />);

export const IconMenu = createIcon("IconMenu", <path d="M4 7h16M4 12h16M4 17h16" />);

export const IconMegaphone = createIcon(
  "IconMegaphone",
  <>
    <path d="M4 10v4a1 1 0 0 0 1 1h2l5 4V5L7 9H5a1 1 0 0 0-1 1Z" />
    <path d="M15.5 9.5a3.5 3.5 0 0 1 0 5" />
    <path d="M18.5 7a7 7 0 0 1 0 10" />
  </>,
);

export const IconStore = createIcon(
  "IconStore",
  <>
    <path d="M4.5 10.5V19a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-8.5" />
    <path d="M3 8.2 4.6 4h14.8L21 8.2a2.6 2.6 0 0 1-4.5 1.8 2.6 2.6 0 0 1-4.5 0 2.6 2.6 0 0 1-4.5 0A2.6 2.6 0 0 1 3 8.2Z" />
    <path d="M10 20v-4.5h4V20" />
  </>,
);

export const IconGift = createIcon(
  "IconGift",
  <>
    <rect x="3" y="8" width="18" height="4.5" rx="1.2" />
    <path d="M5 12.5V19a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-6.5" />
    <path d="M12 8v12" />
    <path d="M12 8c-1.2-2.8-5-3.4-5-1.2C7 8 9.5 8 12 8Zm0 0c1.2-2.8 5-3.4 5-1.2C17 8 14.5 8 12 8Z" />
  </>,
);

export const IconDocument = createIcon(
  "IconDocument",
  <>
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
    <path d="M14 3v5h5" />
    <path d="M9 13h6M9 17h4" />
  </>,
);

export const IconUsers = createIcon(
  "IconUsers",
  <>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M3 20a6 6 0 0 1 12 0" />
    <path d="M15.5 4.6a3.5 3.5 0 0 1 0 6.8" />
    <path d="M18 14.6a6 6 0 0 1 3 5.4" />
  </>,
);

export const IconUser = createIcon(
  "IconUser",
  <>
    <circle cx="12" cy="8" r="4" />
    <path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" />
  </>,
);

export const IconSettings = createIcon(
  "IconSettings",
  <>
    <path d="M18.84 9.17 L21.42 10.17 L21.42 13.83 L18.84 14.83 L18.84 14.83 L19.96 17.37 L17.37 19.96 L14.83 18.84 L14.83 18.84 L13.83 21.42 L10.17 21.42 L9.17 18.84 L9.17 18.84 L6.63 19.96 L4.04 17.37 L5.16 14.83 L5.16 14.83 L2.58 13.83 L2.58 10.17 L5.16 9.17 L5.16 9.17 L4.04 6.63 L6.63 4.04 L9.17 5.16 L9.17 5.16 L10.17 2.58 L13.83 2.58 L14.83 5.16 L14.83 5.16 L17.37 4.04 L19.96 6.63 L18.84 9.17Z" />
    <circle cx="12" cy="12" r="3" />
  </>,
);

export const IconHelp = createIcon(
  "IconHelp",
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.4c-.6.3-1 .8-1 1.4v.4" />
    <path d="M12 16.8h.01" />
  </>,
);

export const IconLogout = createIcon(
  "IconLogout",
  <>
    <path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3" />
    <path d="m15.5 16.5 4.5-4.5-4.5-4.5" />
    <path d="M20 12H9" />
  </>,
);

export const IconTrendUp = createIcon(
  "IconTrendUp",
  <>
    <path d="m3 17 6-6 4 4 8-8" />
    <path d="M15 7h6v6" />
  </>,
);

export const IconTrendDown = createIcon(
  "IconTrendDown",
  <>
    <path d="m3 7 6 6 4-4 8 8" />
    <path d="M15 17h6v-6" />
  </>,
);

export const IconArrowUp = createIcon("IconArrowUp", <path d="M12 19V5M6 11l6-6 6 6" />);

export const IconArrowDownLeft = createIcon("IconArrowDownLeft", <path d="M17 7 7 17M16 17H7V8" />);

export const IconInfo = createIcon(
  "IconInfo",
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5.5M12 7.6h.01" />
  </>,
);

export const IconCopy = createIcon(
  "IconCopy",
  <>
    <rect x="8.5" y="8.5" width="12" height="12" rx="2.5" />
    <path d="M15.5 8.5V6a2.5 2.5 0 0 0-2.5-2.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5" />
  </>,
);

export const IconEye = createIcon(
  "IconEye",
  <>
    <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
    <circle cx="12" cy="12" r="3" />
  </>,
);

export const IconEyeOff = createIcon(
  "IconEyeOff",
  <>
    <path d="M10.6 5.6A9.8 9.8 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-2.7 3.4M6.6 6.6A16.6 16.6 0 0 0 2.5 12S6 18.5 12 18.5a9.4 9.4 0 0 0 5.4-1.7" />
    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    <path d="m3 3 18 18" />
  </>,
);

export const IconDownload = createIcon(
  "IconDownload",
  <>
    <path d="M12 4v11M7 10.5l5 5 5-5" />
    <path d="M4.5 19.5h15" />
  </>,
);

export const IconSend = createIcon(
  "IconSend",
  <>
    <path d="M21 3 10.5 13.5" />
    <path d="m21 3-6.5 18-4-7.5L3 9.5Z" />
  </>,
);

export const IconLayers = createIcon(
  "IconLayers",
  <>
    <path d="m12 3 9 5-9 5-9-5Z" />
    <path d="m3 12.5 9 5 9-5" />
    <path d="m3 16.5 9 5 9-5" />
  </>,
);

export const IconBank = createIcon(
  "IconBank",
  <>
    <path d="M3 9.5 12 4l9 5.5" />
    <path d="M5 10v7M9.7 10v7M14.3 10v7M19 10v7" />
    <path d="M3.5 20h17" />
  </>,
);

export const IconLock = createIcon(
  "IconLock",
  <>
    <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
    <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
  </>,
);

export const IconClock = createIcon(
  "IconClock",
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7.5V12l3 2" />
  </>,
);

export const IconServer = createIcon(
  "IconServer",
  <>
    <rect x="3.5" y="4" width="17" height="7" rx="2" />
    <rect x="3.5" y="13" width="17" height="7" rx="2" />
    <path d="M7.5 7.5h.01M7.5 16.5h.01" />
  </>,
);

export const IconShieldCheck = createIcon(
  "IconShieldCheck",
  <>
    <path d="M12 3 4.5 6v5.5c0 4.5 3.2 8.2 7.5 9.5 4.3-1.3 7.5-5 7.5-9.5V6Z" />
    <path d="m8.8 12 2.2 2.2 4.2-4.4" />
  </>,
);

export const IconSliders = createIcon(
  "IconSliders",
  <>
    <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
    <circle cx="15" cy="7" r="2" />
    <circle cx="9" cy="17" r="2" />
  </>,
);

export const IconMoreVertical = createIcon(
  "IconMoreVertical",
  <path d="M12 5.5h.01M12 12h.01M12 18.5h.01" strokeWidth={2.6} />,
);

export const IconUserPlus = createIcon(
  "IconUserPlus",
  <>
    <circle cx="9.5" cy="8" r="3.5" />
    <path d="M3.5 20a6 6 0 0 1 12 0" />
    <path d="M18.5 8v6M15.5 11h6" />
  </>,
);

export const IconList = createIcon("IconList", <path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" />);

export const IconCalendar = createIcon(
  "IconCalendar",
  <>
    <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
  </>,
);

export const IconUpload = createIcon(
  "IconUpload",
  <>
    <path d="M12 16V5M7 9.5l5-5 5 5" />
    <path d="M4.5 19.5h15" />
  </>,
);

export const IconReceipt = createIcon(
  "IconReceipt",
  <>
    <path d="M6 3.5h12v17l-3-2-3 2-3-2-3 2Z" />
    <path d="M9 8.5h6M9 12h6" />
  </>,
);
