import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { CircleHelp } from 'lucide-react';
import { SearchInput } from '../../components/ui/Data';
import { ColorListShell } from '../../components/ui';
import './HowItWorks.scss';

interface PageDef {
    name: string;
    path?: string;
    definition: string;
    how: string;
    when: string;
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
        intro: 'This app is the studio office: people, jobs, shoots, money, and prints. Each menu group is a stage of that work. Open a page name below to go there.',
        pages: [
            {
                name: 'Dashboard',
                path: '/admin/dashboard',
                definition: 'The home screen. It shows today’s numbers and shortcuts. It does not create bookings, events, or payments.',
                how: 'After login you land here. Cards show revenue, bookings, events, customers and open orders. Click a card to open that page. Use How it works at the top to read these definitions.',
                when: 'Use it to see what needs attention. Do not use it to enter a new job — that is Bookings or Events.',
            },
            {
                name: 'How it works',
                path: '/admin/guide',
                definition: 'This glossary. Every admin page has a definition, how it works, and when to use it.',
                how: 'Search a page name, or jump a menu group. The page title is a heading. The gold label marks the definition. The grey text is the working steps. Click a page name to open it if you have access.',
                when: 'Use it when you are not sure what a menu item is for — for example Bookings vs Events, or Create QR vs the event QR.',
            },
        ],
    },
    {
        id: 'master',
        title: 'Master',
        intro: 'Master is the studio’s address book and price list. Set this up first. Bookings, events and invoices read names and prices from here.',
        pages: [
            {
                name: 'Staff',
                path: '/admin/staff',
                definition: 'Everyone who works in the studio and can sign in: photographers, editors, office, printing and delivery.',
                how: 'Add a person, set a password if they should log in, pick a role, keep status Active. Roles decide which menus they see. User access control can hide extra pages. Payroll reads this same staff list.',
                when: 'Use it when someone joins or leaves. Do not add clients here — clients belong on Customers.',
            },
            {
                name: 'Customers',
                path: '/admin/customers',
                definition: 'Every person the studio talks to as a client — even if they have not booked yet.',
                how: 'Only name is required. Phone, email and address are optional. Set current status (Follow up, Quotation rejected, Completed), follow-up status (Pending, Scheduled, Done) and the next follow-up date. History lists bookings, events, orders, payments and client pages sent to them.',
                when: 'Create a customer first, then a booking, event or client page. Do not use this page to upload photos.',
            },
            {
                name: 'Services',
                path: '/admin/services',
                definition: 'Single sellable lines the studio quotes: wedding coverage, extra hours, pre-wedding, and similar.',
                how: 'Add a name and price. Packages and bookings pick from this list so quotes stay the same across the team.',
                when: 'Use it to maintain the rate card. Do not record a paid job here — that is a booking or a payment.',
            },
            {
                name: 'Packages',
                path: '/admin/packages',
                definition: 'A bundle of services sold as one offer, such as a full wedding package.',
                how: 'Build a package from services, set the package price, then attach it on a booking. Changing a package later does not rewrite old bookings.',
                when: 'Use it for standard quotes. One-off extras can still be added on the booking.',
            },
            {
                name: 'Coupons',
                path: '/admin/coupons',
                definition: 'Discount codes for a booking or a store order.',
                how: 'Create a code, amount or percent off, and optional start/end dates. Staff apply it at booking or checkout. Expired codes stop working on their own.',
                when: 'Use it for offers. Do not type a discount only in notes if you need it on the invoice.',
            },
        ],
    },
    {
        id: 'operation',
        title: 'Operation',
        intro: 'Operation is the shoot pipeline: book the job, run the day, share photos, send a client page, and track kit.',
        pages: [
            {
                name: 'Bookings',
                path: '/admin/bookings',
                definition: 'The commercial job card. It is the enquiry, quote and confirmation — money and package — not the live shoot folder.',
                how: 'Create a booking for a customer. Set event type, date, venue, package and amounts. Advance and balance show here. Status moves enquiry → confirmed → completed or cancelled. Confirming can create or link an Event.',
                when: 'Use it when a client asks for a quote or pays an advance. Do not upload photos or print the guest QR here — that is Events.',
            },
            {
                name: 'Events',
                path: '/admin/events',
                definition: 'The actual shoot day: date, team, gallery, QR and photos for that job.',
                how: 'Add an event for a customer (optional booking). The gallery and the main guest QR are created with the event. Open the event to assign staff, upload, see the QR, live camera and album proofs.',
                when: 'Use it when the shoot is real and you need a gallery. You do not need Create QR for this default event QR.',
            },
            {
                name: 'Galleries and QR',
                path: '/admin/galleries',
                definition: 'The client photo gallery for an event: albums, publish status, watermark and guest access.',
                how: 'Each event has one gallery. Publish when previews are ready. Guests open the link or scan the event QR. Open a gallery to manage albums, expiry and downloads.',
                when: 'Use it to control what guests see. Creating the first QR is already done on the event.',
            },
            {
                name: 'Client pages',
                path: '/admin/pages',
                definition: 'A one-page link you send on WhatsApp: photos, video, map or file for one customer. It is not the event gallery.',
                how: 'Create a page, pick the customer and optional event, add a cover, then Copy or WhatsApp. Opens are tracked (date and time). The page also shows on that customer’s history. Follow-up / rejected / completed is stored on the customer, not on the page.',
                when: 'Use it to share a quotation look, teaser or collection. Do not use it instead of the full event gallery.',
            },
            {
                name: 'Find my photos',
                path: '/find/:token',
                definition: 'Guest page for one event QR: selfie or upload a face, then only matching photos and download. Runs on your server.',
                how: 'Upload the event photos, turn on Find my photos in Settings, open the event and click Index faces. Share or print the Find my photos link (same QR token, /find/… not /g/…). Guests consent, take a selfie or upload, then download matches. Faces are not stored.',
                when: 'Use it when many guests share one gallery (wedding, 1500 shots) and each person should only see themselves.',
            },
            {
                name: 'Create QR',
                path: '/admin/qr/create',
                definition: 'A tool for extra QR codes. It is not how the event’s main QR is made.',
                how: 'Pick an existing gallery. You can make a whole-gallery spare, an album-only code, or a single-photo code, with optional label, expiry and scan limit.',
                when: 'Use it for a second print, an album table QR, or an expiring guest code. Skip it if you only need the QR on the event page.',
            },
            {
                name: 'Manage QR',
                path: '/admin/qr',
                definition: 'The list of every guest QR token the studio has issued.',
                how: 'Search by customer or event. See use count and state (active, revoked, expired). Show, download, revoke or regenerate a leaked or lost code.',
                when: 'Use it to turn a code off or reprint it. Daily sharing still happens from the event.',
            },
            {
                name: 'Live Camera Upload',
                path: '/admin/upload',
                definition: 'A live ingest: photos from a camera or phone go into the event gallery during the shoot.',
                how: 'Pick the event and upload. Photos land in that gallery so guests can see them when the gallery is live.',
                when: 'Use it on the shoot day. Batch editing still happens on Photos.',
            },
            {
                name: 'Photos',
                path: '/admin/photos',
                definition: 'The studio photo desk: every file’s status from upload through culling, edit and client selection.',
                how: 'Filter by event and status (uploaded, preview, selected, edited). Assign editors, mark selected photos after the client chooses, and keep delivery moving.',
                when: 'Use it for production. Guest viewing is the gallery, not this list.',
            },
            {
                name: 'Asset management',
                path: '/admin/assets',
                definition: 'Studio kit: cameras, lenses and lights, and who has them for a shoot.',
                how: 'Add an asset, assign it on an event, return it after the job.',
                when: 'Use it so kit is not lost. This is not the product catalogue for sale — that is Client Store.',
            },
        ],
    },
    {
        id: 'finance',
        title: 'Finance',
        intro: 'Finance is money in, money out, staff pay, and closing the day or month.',
        pages: [
            {
                name: 'Day-to-day expenses',
                path: '/admin/expenses',
                definition: 'The studio cash book for income and expense that is not a customer booking invoice — materials, rent, tea, small advances.',
                how: 'Choose Expense or Income, amount, date, category, payment mode and a note. Optional bill / invoice / UPI number. The same day’s entries also list on End of day under Studio cashbook.',
                when: 'Use it for studio spend and miscellaneous cash. Customer package collections belong on Payments, against a booking or order.',
            },
            {
                name: 'Payments management',
                path: '/admin/payments',
                definition: 'Every collection from a client: booking advance, balance, photo sales and refunds. It is not the studio cashbook.',
                how: 'Record or review a payment against a customer, booking or order. Status is success, pending or refunded. GST invoices sit on the invoices tab. Day-to-day expense entries never appear here.',
                when: 'Use it when a customer pays. Tea, rent, lab bills and petty cash stay on Day-to-day expenses.',
            },
            {
                name: 'Payroll',
                path: '/admin/payroll',
                definition: 'Pay for staff: salary, day rate, commission or event share.',
                how: 'Pick the month, choose an active staff member, amount and type, then create. You can also generate drafts from event shares. Mark paid when money has gone out.',
                when: 'Use it after staff exist on Staff. New staff must be Active to appear in the payroll list.',
            },
            {
                name: 'End of day',
                path: '/admin/closing/day',
                definition: 'A close-of-business snapshot of collections for that date.',
                how: 'Open at the end of the day. Review payments taken and note or lock the day.',
                when: 'Use it so the next shift starts from a known cash position.',
            },
            {
                name: 'End of month',
                path: '/admin/closing/month',
                definition: 'The month’s totals: revenue, expenses and outstanding balances.',
                how: 'Pick the month, review against bookings and store sales, then close the period.',
                when: 'Use it for accounts, not for entering a new payment.',
            },
        ],
    },
    {
        id: 'client-store',
        title: 'Client Store',
        intro: 'Client Store is the print shop after the shoot: what you sell, the order, printing, then delivery.',
        pages: [
            {
                name: 'Product Types',
                path: '/admin/product-types',
                definition: 'Groups of physical products: prints, frames, albums, canvas.',
                how: 'Create types first. Products & Frames sit under a type so the catalogue stays tidy.',
                when: 'Set this up before adding products. Do not take an order here.',
            },
            {
                name: 'Products & Frames',
                path: '/admin/products',
                definition: 'The sellable items: size, finish, price and frame options.',
                how: 'Add a product under a type. Customers order from a gallery, or staff create a studio order.',
                when: 'Use it to maintain the shop. Open orders are on Orders.',
            },
            {
                name: 'Orders',
                path: '/admin/orders',
                definition: 'A customer’s print, frame, album or digital-download purchase.',
                how: 'Orders appear when a customer buys or staff create one. Status moves created → paid → processing → delivered or cancelled.',
                when: 'Use it to track the sale. Production is Printing; dispatch is Delivery.',
            },
            {
                name: 'Printing',
                path: '/admin/printing',
                definition: 'The print queue for paid physical orders (lab or in-house).',
                how: 'Paid print jobs land here. Assign, mark in progress, then done so Delivery can take over.',
                when: 'Digital-only orders skip this page.',
            },
            {
                name: 'Delivery',
                path: '/admin/delivery',
                definition: 'Dispatch of finished prints and albums — pickup or courier.',
                how: 'Jobs show when they are ready to leave. Mark packed, out for delivery, or delivered. Assign a delivery person if you use that role.',
                when: 'Use it after printing is done, not to create the original order.',
            },
        ],
    },
    {
        id: 'report',
        title: 'Report',
        intro: 'Reports are read-only. They never change a booking or a payment.',
        pages: [
            {
                name: 'All reports',
                path: '/admin/reports',
                definition: 'Charts and tables for revenue, bookings, payments, events, photo sales, downloads, customers and staff.',
                how: 'Pick a report type and date range. Export if you need a spreadsheet.',
                when: 'Use it to review performance. To record money, go to Payments or Expenses.',
            },
        ],
    },
    {
        id: 'settings',
        title: 'Settings',
        intro: 'Settings is studio identity, the public website, and who may open which page.',
        pages: [
            {
                name: 'Website content',
                path: '/admin/website',
                definition: 'The public marketing site: hero, services, recent work, and reviews. Catalog, packages, and events are not published here.',
                how: 'Add services and recent-work photos on this page, save, then check the live studio website.',
                when: 'Use it for the brochure site. Client photos stay in Galleries. Booking services stay in Catalog.',
            },
            {
                name: 'Subscription',
                path: '/admin/subscription',
                definition: 'The studio’s PhotoLab plan: monthly price, total storage, and monthly photo delivery.',
                how: 'Open Usage for bars of what you have used. Plans to upgrade. Add-ons for extra storage after payment is verified on the server. Payments lists invoices. Storage is a running total, not a monthly refill. Delivery bandwidth resets each billing cycle.',
                when: 'Use it before a busy wedding month, when uploads stop, or when staff cannot be added. Plan prices are changed on Plan configuration.',
            },
            {
                name: 'Plan configuration',
                path: '/admin/subscription-admin',
                definition: 'Owner tools: every studio’s plan, usage, extra storage, grace days, and plan prices. Changes are audit-logged.',
                how: 'Change a studio plan or status, add GB, edit Starter/Professional/Business rupee prices and limits. Photos are never deleted automatically when a plan expires.',
                when: 'Use it for support and fair-use. Customers buy from Subscription.',
            },
            {
                name: 'Settings',
                path: '/admin/settings',
                definition: 'Studio letterhead and defaults: name, GST, print prices, watermark, notifications and AI switches.',
                how: 'Studio tab is contact details. Pricing is default rates. Gallery tab is watermark and preview size. Notifications toggle email/WhatsApp. AI turns face search or culling on or off.',
                when: 'Change this rarely. Day-to-day jobs stay in Operation.',
            },
            {
                name: 'Audit logs',
                path: '/admin/audit-logs',
                definition: 'A history of who changed what — customers, payments, access. Not editable.',
                how: 'Search by user or action when something is in dispute.',
                when: 'Use it for checks, not for doing the original work.',
            },
            {
                name: 'User access control',
                path: '/admin/user-access-control',
                definition: 'Role permissions: which menus and actions each role may use.',
                how: 'Pick a role on the left. Tick permissions on the right. Save. Super Admin always has everything. Custom roles can be added.',
                when: 'Use it when a role should see fewer pages. Individual people are created on Staff.',
            },
        ],
    },
    {
        id: 'support',
        title: 'Support',
        intro: 'Tickets are written issues that need a reply, not a new booking.',
        pages: [
            {
                name: 'Tickets',
                path: '/admin/tickets',
                definition: 'A message thread for staff issues or a customer photo request.',
                how: 'Open a ticket, assign, reply, close. Gallery photo-request tickets can appear here too.',
                when: 'Use it when you need a record. Casual WhatsApp is not stored as a ticket unless you copy it in.',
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
            pages: section.pages.filter((page) => [section.title, section.intro, page.name, page.definition, page.how, page.when].join(' ').toLowerCase().includes(term)),
        })).filter((section) => section.pages.length > 0 || section.title.toLowerCase().includes(term) || section.intro.toLowerCase().includes(term));
    }, [term]);

    return (
        <div>
            <ColorListShell
                icon={CircleHelp}
                tone="violet"
                title="How it works"
                subtitle="Definition of every page, then how to use it"
                actions={<SearchInput value={q} onChange={setQ} placeholder="Search a page name" className="min-w-[12rem] flex-1 sm:max-w-xs" inputClassName="rounded-full" />}
            >
                <div className="space-y-8 p-4 sm:p-5">
                    <p className="guide-lead">
                        Studio path: <strong>Customer</strong> → <strong>Booking</strong> (quote and money) → <strong>Event</strong> (gallery and QR) → <strong>Photos</strong> → <strong>Payments</strong> → <strong>Client Store</strong> (order, print, delivery). A <strong>Client page</strong> is only a WhatsApp share, not the gallery.
                    </p>
                    <nav className="guide-jump" aria-label="Jump to menu group">
                        {GUIDE.map((section) => (
                            <a key={section.id} href={`#${section.id}`}>
                                {section.title}
                            </a>
                        ))}
                    </nav>
                    {sections.length === 0 ? <p className="guide-body py-10 text-center">No pages match that search.</p> : null}
                    {sections.map((section) => (
                        <section key={section.id} id={section.id} className="guide-section">
                            <p className="guide-section__kicker">Menu group</p>
                            <h2 className="guide-section__title">{section.title}</h2>
                            <p className="guide-section__intro">{section.intro}</p>
                            <ul className="mt-4 space-y-3">
                                {section.pages.map((page) => (
                                    <li key={page.name} className="guide-card">
                                        <h3 className="guide-card__name">
                                            {page.path ? <Link to={page.path}>{page.name}</Link> : page.name}
                                        </h3>
                                        <p className="guide-label">Definition</p>
                                        <p className="guide-definition">{page.definition}</p>
                                        <p className="guide-label">How it works</p>
                                        <p className="guide-body">{page.how}</p>
                                        <p className="guide-label">When to use</p>
                                        <p className="guide-body">{page.when}</p>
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
