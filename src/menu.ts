/*
 * Developer by: Buildnexdev.in
 * Devevloper : Nandhakumar@gmail.com
 * Last Edited : 06-10-2026
 */
import type { Role } from './hooks/useAuth';

export interface MenuLeaf {
    id: string;
    text: string;
    path: string;
    icon: string;
    end?: boolean;
    hide?: boolean;
    anyOf?: string[];
    roles?: Role[];
}

export interface MenuGroup {
    id: string;
    text: string;
    path: string;
    icon: string;
    subMenu: Record<string, MenuLeaf>;
}

const item = (leaf: MenuLeaf): MenuLeaf => leaf;

export const loginPages = {
    login: item({ id: 'login', text: 'Login', path: '/login', icon: 'LogIn', hide: true }),
    register: item({ id: 'register', text: 'Register', path: '/register', icon: 'UserPlus', hide: true }),
    forgotPassword: item({ id: 'forgotPassword', text: 'Forgot password', path: '/forgot-password', icon: 'KeyRound', hide: true }),
    dashboard: item({ id: 'dashboard', text: 'Dashboard', path: '/admin/dashboard', icon: 'LayoutDashboard', hide: true }),
    page404: item({ id: 'page404', text: 'Page not found', path: '/404', icon: 'FileQuestion', hide: true }),
};

/** Master data: people, catalog, studio setup. */
export const masterPageMenu: MenuGroup = {
    id: 'master',
    text: 'Master',
    path: '/admin/customers',
    icon: 'Layers',
    subMenu: {
        staff: item({ id: 'staff', text: 'Staff', path: '/admin/staff', icon: 'UserCog', anyOf: ['users.manage', 'staff.manage'] }),
        customers: item({ id: 'customers', text: 'Customers', path: '/admin/customers', icon: 'Users', anyOf: ['customers.view', 'customers.manage'] }),
        services: item({ id: 'services', text: 'Services', path: '/admin/services', icon: 'Briefcase', anyOf: ['pricing.manage'] }),
        packages: item({ id: 'packages', text: 'Packages', path: '/admin/packages', icon: 'Package', anyOf: ['pricing.manage'] }),
        coupons: item({ id: 'coupons', text: 'Coupons', path: '/admin/coupons', icon: 'Tag', anyOf: ['pricing.manage'] }),
        companies: item({ id: 'companies', text: 'Companies & Studios', path: '/admin/companies', icon: 'Building2', roles: ['SUPER_ADMIN'] }),
    },
};

/** Print shop: catalog, orders, production and dispatch. */
export const clientStorePageMenu: MenuGroup = {
    id: 'clientStore',
    text: 'Client Store',
    path: '/admin/products',
    icon: 'Store',
    subMenu: {
        productTypes: item({ id: 'productTypes', text: 'Product Types', path: '/admin/product-types', icon: 'Layers', anyOf: ['pricing.manage', 'orders.view'] }),
        products: item({ id: 'products', text: 'Products & Frames', path: '/admin/products', icon: 'ShoppingBag', anyOf: ['pricing.manage', 'orders.view'] }),
        orders: item({ id: 'orders', text: 'Orders', path: '/admin/orders', icon: 'ShoppingBag', anyOf: ['orders.view', 'orders.manage'] }),
        delivery: item({ id: 'delivery', text: 'Delivery', path: '/admin/delivery', icon: 'Truck', anyOf: ['delivery.manage'] }),
        printing: item({ id: 'printing', text: 'Printing', path: '/admin/printing', icon: 'Printer', anyOf: ['printing.manage'] }),
    },
};

/** Studio configuration, website, access and audit. */
export const settingsPageMenu: MenuGroup = {
    id: 'settings',
    text: 'Settings',
    path: '/admin/settings',
    icon: 'Settings',
    subMenu: {
        website: item({ id: 'website', text: 'Website content', path: '/admin/website', icon: 'Globe', anyOf: ['pricing.manage'] }),
        settings: item({ id: 'settings', text: 'Settings', path: '/admin/settings', icon: 'Settings', anyOf: ['settings.manage', 'pricing.manage', 'roles.manage'] }),
        subscription: item({ id: 'subscription', text: 'Subscription', path: '/admin/subscription', icon: 'Wallet', anyOf: ['settings.manage', 'dashboard.view', 'payments.view'] }),
        subscriptionAdmin: item({ id: 'subscriptionAdmin', text: 'Plan configuration', path: '/admin/subscription-admin', icon: 'BadgeIndianRupee', anyOf: ['settings.manage'], roles: ['SUPER_ADMIN', 'STUDIO_OWNER'] }),
        audit: item({ id: 'audit', text: 'Audit logs', path: '/admin/audit-logs', icon: 'ShieldCheck', anyOf: ['audit.view'] }),
        userAccess: item({
            id: 'userAccess',
            text: 'User access control',
            path: '/admin/user-access-control',
            icon: 'KeyRound',
            anyOf: ['roles.manage', 'users.manage'],
        }),
    },
};

/** Day-to-day studio work. */
export const operationPageMenu: MenuGroup = {
    id: 'operation',
    text: 'Operation',
    path: '/admin/bookings',
    icon: 'ShoppingBag',
    subMenu: {
        bookings: item({ id: 'bookings', text: 'Bookings', path: '/admin/bookings', icon: 'CalendarCheck', anyOf: ['bookings.view', 'bookings.manage'] }),
        events: item({ id: 'events', text: 'Events', path: '/admin/events', icon: 'Calendar', anyOf: ['events.view', 'events.manage'] }),
        galleries: item({ id: 'galleries', text: 'Galleries and QR', path: '/admin/galleries', icon: 'Images', anyOf: ['galleries.manage'] }),
        trackablePages: item({ id: 'trackablePages', text: 'Client pages', path: '/admin/pages', icon: 'BookOpen', anyOf: ['galleries.manage', 'pricing.manage', 'events.manage'] }),
        createQr: item({ id: 'createQr', text: 'Create QR', path: '/admin/qr/create', icon: 'QrCode', anyOf: ['galleries.manage'] }),
        manageQr: item({ id: 'manageQr', text: 'Manage QR', path: '/admin/qr', icon: 'ScanLine', end: true, anyOf: ['galleries.manage'] }),
        liveUpload: item({ id: 'liveUpload', text: 'Live Camera Upload', path: '/admin/upload', icon: 'Camera', anyOf: ['photos.manage', 'events.manage'] }),
        photos: item({ id: 'photos', text: 'Photos', path: '/admin/photos', icon: 'Image', anyOf: ['photos.manage'] }),
        equipment: item({ id: 'equipment', text: 'Asset management', path: '/admin/assets', icon: 'Package', anyOf: ['events.view', 'events.manage'] }),
    },
};

export const financePageMenu: MenuGroup = {
    id: 'finance',
    text: 'Finance',
    path: '/admin/payments',
    icon: 'Banknote',
    subMenu: {
        expenses: item({ id: 'expenses', text: 'Day-to-day expenses', path: '/admin/expenses', icon: 'Receipt', anyOf: ['payments.view'] }),
        payments: item({ id: 'payments', text: 'Payments management', path: '/admin/payments', icon: 'Banknote', anyOf: ['payments.view'] }),
        payroll: item({ id: 'payroll', text: 'Payroll', path: '/admin/payroll', icon: 'Briefcase', anyOf: ['payments.view', 'staff.manage'] }),
        endOfDay: item({ id: 'endOfDay', text: 'End of day', path: '/admin/closing/day', icon: 'CalendarCheck', anyOf: ['payments.view', 'reports.view'] }),
        endOfMonth: item({ id: 'endOfMonth', text: 'End of month', path: '/admin/closing/month', icon: 'BarChart3', anyOf: ['payments.view', 'reports.view'] }),
    },
};

export const reportsPageMenu: MenuGroup = {
    id: 'reports',
    text: 'Report',
    path: '/admin/reports',
    icon: 'BarChart3',
    subMenu: {
        reports: item({ id: 'reports', text: 'All reports', path: '/admin/reports', icon: 'BarChart3', anyOf: ['reports.view'] }),
    },
};

/** @deprecated Prefer masterPageMenu / operationPageMenu — kept for older aside exports. */
export const userManagementPageMenu = masterPageMenu;
export const customerManagementPageMenu = masterPageMenu;
export const packageManagementPageMenu = masterPageMenu;
export const productManagementPageMenu = clientStorePageMenu;
export const eventManagementPageMenu = operationPageMenu;
export const orderManagementPageMenu = clientStorePageMenu;
export const assetManagementPageMenu = operationPageMenu;

export const adminOverviewMenu: MenuGroup = {
    id: 'overview',
    text: '',
    path: '/admin/dashboard',
    icon: 'LayoutDashboard',
    subMenu: {
        dashboard: item({ id: 'adminDashboard', text: 'Dashboard', path: '/admin/dashboard', icon: 'LayoutDashboard', end: true }),
    },
};

export const adminMenus: MenuGroup[] = [
    masterPageMenu,
    operationPageMenu,
    financePageMenu,
    clientStorePageMenu,
    reportsPageMenu,
    settingsPageMenu,
    {
        id: 'support',
        text: 'Support',
        path: '/admin/tickets',
        icon: 'Ticket',
        subMenu: {
            tickets: item({ id: 'adminTickets', text: 'Tickets', path: '/admin/tickets', icon: 'Ticket' }),
        },
    },
    {
        id: 'help',
        text: 'Help',
        path: '/admin/guide',
        icon: 'CircleHelp',
        subMenu: {
            guide: item({ id: 'studioGuide', text: 'How it works', path: '/admin/guide', icon: 'CircleHelp' }),
        },
    },
];

export const customerPageMenu: MenuGroup = {
    id: 'customer',
    text: '',
    path: '/customer/dashboard',
    icon: 'LayoutDashboard',
    subMenu: {
        dashboard: item({ id: 'customerDashboard', text: 'Dashboard', path: '/customer/dashboard', icon: 'LayoutDashboard' }),
        bookings: item({ id: 'customerBookings', text: 'Bookings', path: '/customer/bookings', icon: 'CalendarCheck' }),
        services: item({ id: 'customerServices', text: 'Services', path: '/customer/services', icon: 'Briefcase' }),
        events: item({ id: 'customerEvents', text: 'Events and albums', path: '/customer/events', icon: 'Calendar' }),
        galleries: item({ id: 'customerGalleries', text: 'Galleries', path: '/customer/galleries', icon: 'Images' }),
        orders: item({ id: 'customerOrders', text: 'Orders', path: '/customer/orders', icon: 'ShoppingBag' }),
        payments: item({ id: 'customerPayments', text: 'Payments', path: '/customer/payments', icon: 'Receipt' }),
        downloads: item({ id: 'customerDownloads', text: 'Downloads', path: '/customer/downloads', icon: 'Download' }),
        tickets: item({ id: 'customerTickets', text: 'Tickets', path: '/customer/tickets', icon: 'Ticket' }),
        notifications: item({ id: 'customerNotifications', text: 'Notifications', path: '/customer/notifications', icon: 'Bell' }),
        profile: item({ id: 'customerProfile', text: 'Profile', path: '/customer/profile', icon: 'User' }),
    },
};

export const photographerPageMenu: MenuGroup = {
    id: 'photographer',
    text: '',
    path: '/photographer/dashboard',
    icon: 'Camera',
    subMenu: {
        dashboard: item({ id: 'photographerDashboard', text: 'Dashboard', path: '/photographer/dashboard', icon: 'LayoutDashboard' }),
        events: item({ id: 'photographerEvents', text: 'My events', path: '/photographer/events', icon: 'Calendar' }),
        upload: item({ id: 'photographerUpload', text: 'Upload', path: '/photographer/upload', icon: 'Upload' }),
        camera: item({ id: 'photographerCamera', text: 'Camera setup', path: '/photographer/camera-setup', icon: 'Camera' }),
        tasks: item({ id: 'photographerTasks', text: 'Tasks', path: '/photographer/tasks', icon: 'ListChecks' }),
        tickets: item({ id: 'photographerTickets', text: 'Tickets', path: '/photographer/tickets', icon: 'Ticket' }),
        profile: item({ id: 'photographerProfile', text: 'Profile', path: '/photographer/profile', icon: 'User' }),
    },
};

export const editorPageMenu: MenuGroup = {
    id: 'editor',
    text: '',
    path: '/editor/dashboard',
    icon: 'Wand2',
    subMenu: {
        dashboard: item({ id: 'editorDashboard', text: 'Dashboard', path: '/editor/dashboard', icon: 'LayoutDashboard' }),
        tasks: item({ id: 'editorTasks', text: 'Tasks', path: '/editor/tasks', icon: 'ClipboardList', anyOf: ['photos.edit'] }),
        photos: item({ id: 'editorPhotos', text: 'Photos', path: '/editor/photos', icon: 'Wand2', anyOf: ['photos.edit'] }),
        albums: item({ id: 'editorAlbums', text: 'Albums', path: '/editor/albums', icon: 'BookImage', anyOf: ['proofs.manage'] }),
        proofs: item({ id: 'editorProofs', text: 'Proofs and revisions', path: '/editor/proofs', icon: 'BookOpen', anyOf: ['proofs.manage'] }),
        tickets: item({ id: 'editorTickets', text: 'Tickets', path: '/editor/tickets', icon: 'Ticket' }),
        profile: item({ id: 'editorProfile', text: 'Profile', path: '/editor/profile', icon: 'User' }),
    },
};

export const deliveryPageMenu: MenuGroup = {
    id: 'delivery',
    text: '',
    path: '/delivery/dashboard',
    icon: 'Truck',
    subMenu: {
        dashboard: item({ id: 'deliveryDashboard', text: 'Dashboard', path: '/delivery/dashboard', icon: 'LayoutDashboard' }),
        orders: item({ id: 'deliveryOrders', text: 'Orders', path: '/delivery/orders', icon: 'ShoppingBag', anyOf: ['orders.view'] }),
        printing: item({ id: 'deliveryPrinting', text: 'Printing', path: '/delivery/printing', icon: 'Printer', anyOf: ['printing.manage'] }),
        dispatch: item({ id: 'deliveryDispatch', text: 'Dispatch', path: '/delivery/dispatch', icon: 'Truck', anyOf: ['delivery.manage'] }),
        tickets: item({ id: 'deliveryTickets', text: 'Tickets', path: '/delivery/tickets', icon: 'Ticket' }),
        profile: item({ id: 'deliveryProfile', text: 'Profile', path: '/delivery/profile', icon: 'User' }),
    },
};

export const profilePageMenu = {
    profile: item({ id: 'profile', text: 'Profile', path: '/admin/profile', icon: 'User' }),
};
