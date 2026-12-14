import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { CircleHelp } from 'lucide-react';
import { SearchInput } from '../../components/ui/Data';
import { ColorListShell } from '../../components/ui';

interface PageDef {
    name: string;
    path?: string;
    purpose: string;
    how: string;
}

interface GuideSection {
    id: string;
    title: string;
    intro: string;
    pages: PageDef[];
}

const GUIDE: GuideSection[] = [
    {
        id: 'overview',
        title: 'Overview',
        intro: 'This studio app runs one photography business from enquiry to delivery. Work moves through Master (who and what you sell), Operation (shoots and galleries), Finance (money), then Client Store (prints and dispatch).',
        pages: [
            {
                name: 'Dashboard',
                path: '/admin/dashboard',
                purpose: 'Home screen for today: bookings, events, collections and work that needs attention.',
                how: 'Open it after login. Cards summarise revenue, upcoming shoots and pending jobs. Click a card to jump to that page. Nothing is edited here — it only shows what is already happening in other modules.',
            },
        ],
    },
    {
        id: 'master',
        title: 'Master',
        intro: 'People and the catalog you sell. Set these up first so bookings, events and invoices have the right names and prices.',
        pages: [
            {
                name: 'Staff',
                path: '/admin/staff',
                purpose: 'Photographers, editors, office and delivery people who log in and do studio work.',
                how: 'Add a person with a name (and optional login). Assign a role so they only see their area. Photographers get event assignments, editors get photo tasks, delivery staff get print jobs. Turn off access here if someone leaves.',
            },
            {
                name: 'Customers',
                path: '/admin/customers',
                purpose: 'Every client the studio talks to — even before they book.',
                how: 'Name is enough to save. Add phone or email later. Set pipeline status (Follow up, Quotation rejected, Completed), follow-up status (Pending, Scheduled, Done) and the next follow-up date. History shows bookings, events, orders, payments and client pages sent to them.',
            },
            {
                name: 'Services',
                path: '/admin/services',
                purpose: 'What you shoot or sell as a line item (wedding coverage, pre-wedding, extra hours).',
                how: 'Create named services with price. Packages and bookings pick from this list so quotes stay consistent.',
            },
            {
                name: 'Packages',
                path: '/admin/packages',
                purpose: 'Bundles of services you quote often (for example a full wedding package).',
                how: 'Build a package from services, set a package price, then attach it on a booking. Changing a package later does not rewrite old bookings.',
            },
            {
                name: 'Coupons',
                path: '/admin/coupons',
                purpose: 'Discount codes for bookings or store orders.',
                how: 'Create a code, amount or percent off, and optional dates. Staff apply it at booking or checkout. Expired codes stop working automatically.',
            },
        ],
    },
    {
        id: 'operation',
        title: 'Operation',
        intro: 'Day-to-day shoot work: book the job, run the event, share photos, send a client page, and track cameras.',
        pages: [
            {
                name: 'Bookings',
                path: '/admin/bookings',
                purpose: 'Enquiries and confirmed jobs before or alongside the event record.',
                how: 'Create a booking for a customer, pick event type, date, package and amounts. Advance and balance show here. Confirming a booking can create or link an event. Status moves from enquiry through confirmed to completed or cancelled.',
            },
            {
                name: 'Events',
                path: '/admin/events',
                purpose: 'The actual shoot day and everything attached to it.',
                how: 'Add an event for a customer (optional booking). The studio gallery and the main guest QR are created with the event. Open an event to assign staff, upload photos, see the QR, live camera upload and album proofs. You do not need Create QR just to get this event QR.',
            },
            {
                name: 'Galleries and QR',
                path: '/admin/galleries',
                purpose: 'Customer galleries: albums, live/publish status, watermark and guest access.',
                how: 'Each event has a gallery. Publish when previews are ready. Guests open the link or scan the event QR. Phone may be required on the web link; a printed QR can skip that gate. Open a gallery to manage albums, expiry and downloads.',
            },
            {
                name: 'Client pages',
                path: '/admin/pages',
                purpose: 'A one-page share (photos, video, map, file) you send on WhatsApp to one customer.',
                how: 'Create a page, pick the customer and optional event, add a cover and extras, then Copy or WhatsApp the link. Opens are tracked (date and time). The same page appears on that customer’s history. Status of the deal (follow-up / rejected / completed) is kept on the customer, not on the page.',
            },
            {
                name: 'Create QR',
                path: '/admin/qr/create',
                purpose: 'Extra QR codes — not the default event QR.',
                how: 'Use this only when you need a second code: album-only, one photo, a labelled spare print, an expiry date or a scan limit. The event already has a whole-gallery QR.',
            },
            {
                name: 'Manage QR',
                path: '/admin/qr',
                purpose: 'All guest QR tokens in one list.',
                how: 'Search by customer or event. See use count and state (active, revoked, expired). Show, download, revoke or regenerate a code if a print was lost or leaked.',
            },
            {
                name: 'Live Camera Upload',
                path: '/admin/upload',
                purpose: 'Push photos from a camera or phone into a live event gallery during the shoot.',
                how: 'Pick the event and upload. Photos land in that event’s gallery so guests can see them quickly when the gallery is live.',
            },
            {
                name: 'Photos',
                path: '/admin/photos',
                purpose: 'Studio-wide photo list: culling, editing status and selection.',
                how: 'Filter by event and status (uploaded, preview, selected, edited). Assign to editors, mark selected photos after the client chooses, and keep delivery moving.',
            },
            {
                name: 'Asset management',
                path: '/admin/assets',
                purpose: 'Cameras, lenses and kit checked out to staff for a shoot.',
                how: 'Add assets, then assign them on an event. Return them after the job so you know what is out and with whom.',
            },
        ],
    },
    {
        id: 'finance',
        title: 'Finance',
        intro: 'Money in and out, staff pay, and daily/monthly close.',
        pages: [
            {
                name: 'Day-to-day expenses',
                path: '/admin/expenses',
                purpose: 'Studio costs that are not payroll (travel, prints bought outside, petty cash).',
                how: 'Log an amount, category and date. Totals feed reports and month close. This is not a customer invoice.',
            },
            {
                name: 'Payments management',
                path: '/admin/payments',
                purpose: 'Every collection: booking advance, balance, photo sales and refunds.',
                how: 'Record or review payments against a customer, booking or order. Status is success, pending or refunded. Use this to see who still owes money.',
            },
            {
                name: 'Payroll',
                path: '/admin/payroll',
                purpose: 'Pay photographers, editors and other staff.',
                how: 'Create payroll entries per person and period. This is internal cost, separate from customer payments.',
            },
            {
                name: 'End of day',
                path: '/admin/closing/day',
                purpose: 'Snapshot of today’s collections and cash position.',
                how: 'Open at close of business. Review payments taken today and lock or note the day so the next shift starts clean.',
            },
            {
                name: 'End of month',
                path: '/admin/closing/month',
                purpose: 'Month totals for revenue, expenses and outstanding balances.',
                how: 'Pick the month, review figures against bookings and store sales, then close the period for reporting.',
            },
        ],
    },
    {
        id: 'client-store',
        title: 'Client Store',
        intro: 'Print shop after the shoot: what you sell, orders, printing and courier.',
        pages: [
            {
                name: 'Product Types',
                path: '/admin/product-types',
                purpose: 'Categories of physical products (prints, frames, albums, canvas).',
                how: 'Define types first. Products and frames belong to a type so the store and orders stay organised.',
            },
            {
                name: 'Products & Frames',
                path: '/admin/products',
                purpose: 'Sellable items with size, finish and price.',
                how: 'Add products under a type, set price and options. Customers order these from a gallery or staff create a studio order.',
            },
            {
                name: 'Orders',
                path: '/admin/orders',
                purpose: 'Photo print, frame, album and digital-download orders.',
                how: 'Orders appear when a customer buys or staff create one. Track status from created to paid, processing, delivered or cancelled. Open an order to see items and payment.',
            },
            {
                name: 'Delivery',
                path: '/admin/delivery',
                purpose: 'Dispatch of finished prints and albums.',
                how: 'Jobs show after printing (or when pickup/courier is needed). Mark packed, out for delivery or delivered. Assign a delivery person if you use that role.',
            },
            {
                name: 'Printing',
                path: '/admin/printing',
                purpose: 'Print queue for lab or in-house production.',
                how: 'Paid print orders land here. Assign, mark in progress, then done so Delivery can take over. Digital-only orders skip this page.',
            },
        ],
    },
    {
        id: 'report',
        title: 'Report',
        intro: 'Read-only numbers. Use filters for a date range; export when you need a spreadsheet.',
        pages: [
            {
                name: 'All reports',
                path: '/admin/reports',
                purpose: 'Revenue, bookings, payments, events, photo sales, downloads, customers and staff.',
                how: 'Pick a report type and date range. Charts and tables use live data. Nothing you click here changes a booking or payment.',
            },
        ],
    },
    {
        id: 'settings',
        title: 'Settings',
        intro: 'Studio identity, public website, and who can open which page.',
        pages: [
            {
                name: 'Website content',
                path: '/admin/website',
                purpose: 'Public marketing site: about, portfolio, testimonials.',
                how: 'Edit copy and images the public site shows. This is not the customer gallery. Save, then check the live site.',
            },
            {
                name: 'Settings',
                path: '/admin/settings',
                purpose: 'Studio name, contact, GST, default photo prices, watermark, notifications and AI switches.',
                how: 'Studio tab is your letterhead. Pricing is default print/download rates. Gallery tab sets watermark and preview size. Notifications toggle email/WhatsApp. AI turns face search or culling on or off.',
            },
            {
                name: 'Audit logs',
                path: '/admin/audit-logs',
                purpose: 'Who changed what (customers, payments, access).',
                how: 'Search by user or action. Use it when a payment or permission is in dispute. Logs are not editable.',
            },
            {
                name: 'User access control',
                path: '/admin/user-access-control',
                purpose: 'Per-user page rights on top of their role.',
                how: 'Pick a user and allow view/add/edit/delete on each module. Hide a page they should not see. Super admin always keeps full access.',
            },
        ],
    },
    {
        id: 'support',
        title: 'Support',
        intro: 'Internal tickets between staff and, when used, customer photo requests.',
        pages: [
            {
                name: 'Tickets',
                path: '/admin/tickets',
                purpose: 'Questions and issues that need a reply, not a new booking.',
                how: 'Open a ticket, assign, reply, close. Customer photo-request tickets can appear from the gallery. Keep conversation here instead of chat apps when you need a record.',
            },
        ],
    },
    {
        id: 'help',
        title: 'Help',
        intro: 'This page.',
        pages: [
            {
                name: 'How it works',
                path: '/admin/guide',
                purpose: 'Definitions of every admin page and the usual path through the studio.',
                how: 'Search a page name, or jump a section. Open a page from the title link when you have access. Typical flow: Customer → Booking → Event (gallery + QR) → Photos → Client page if you are still quoting → Payments → Store order → Printing → Delivery.',
            },
        ],
    },
];

export default function HowItWorks() {
    const [q, setQ] = useState('');
    const term = q.trim().toLowerCase();
    const sections = useMemo(() => {
        if (!term) return GUIDE;
        return GUIDE.map((section) => ({
            ...section,
            pages: section.pages.filter((page) => [section.title, section.intro, page.name, page.purpose, page.how].join(' ').toLowerCase().includes(term)),
        })).filter((section) => section.pages.length > 0 || section.title.toLowerCase().includes(term) || section.intro.toLowerCase().includes(term));
    }, [term]);

    return (
        <div>
            <ColorListShell
                icon={CircleHelp}
                tone="violet"
                title="How it works"
                subtitle="What every page is for, and how the studio uses it"
                actions={<SearchInput value={q} onChange={setQ} placeholder="Search a page" className="min-w-[12rem] flex-1 sm:max-w-xs" inputClassName="rounded-full" />}
            >
                <div className="space-y-6 p-4">
                    <p className="text-sm text-stone-600">
                        Typical path: add a <strong>customer</strong>, make a <strong>booking</strong>, run the <strong>event</strong> (gallery and QR are created there), share photos, collect <strong>payments</strong>, then fulfil prints in <strong>Client Store</strong>.
                    </p>
                    <div className="flex flex-wrap gap-2">
                        {GUIDE.map((section) => (
                            <a key={section.id} href={`#${section.id}`} className="rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold text-stone-700 hover:bg-stone-200">
                                {section.title}
                            </a>
                        ))}
                    </div>
                    {sections.length === 0 ? <p className="py-10 text-center text-sm text-stone-500">No pages match that search.</p> : null}
                    {sections.map((section) => (
                        <section key={section.id} id={section.id} className="scroll-mt-24">
                            <h2 className="font-display text-lg font-semibold text-stone-900">{section.title}</h2>
                            <p className="mt-1 text-sm text-stone-600">{section.intro}</p>
                            <ul className="mt-3 space-y-3">
                                {section.pages.map((page) => (
                                    <li key={page.name} className="rounded-2xl border border-stone-200/80 bg-white p-4 shadow-[var(--soft-shadow)]">
                                        <p className="font-semibold text-stone-900">
                                            {page.path ? (
                                                <Link to={page.path} className="hover:text-brand-700">
                                                    {page.name}
                                                </Link>
                                            ) : (
                                                page.name
                                            )}
                                        </p>
                                        <p className="mt-1 text-sm text-stone-800">
                                            <span className="font-medium text-stone-500">What it is. </span>
                                            {page.purpose}
                                        </p>
                                        <p className="mt-1 text-sm text-stone-800">
                                            <span className="font-medium text-stone-500">How it works. </span>
                                            {page.how}
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ))}
                </div>
            </ColorListShell>
        </div>
    );
}
