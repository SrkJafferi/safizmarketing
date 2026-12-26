/**
 * Lake View Apartments — editorial content sourced from the developer brochure
 * supplied by Rahat Associates (public/documents/lake-view-apartments-brochure.pdf).
 * Figures and claims are presented as developer-supplied material.
 */

export const lakeViewStats = [
    { value: "06", label: "Residential Floors" },
    { value: "06", label: "Studio Types" },
    { value: "G+6", label: "Mixed-Use Landmark" },
    { value: "360°", label: "Lake & City Views" },
];

export const lakeViewSpaces = [
    {
        key: "studios",
        eyebrow: "Residences",
        title: "Furnished Studio Apartments",
        tag: "06 studio types · Floors 2–6",
        copy: "Fully furnished, serviced studios on floors two to six — delivered ready for executive rental and short-let use, with lake-facing views and private balconies.",
        image: "/projects/lake-view-apartments-studio-2.jpg",
        href: "#residences",
        cta: "View Residences",
    },
    {
        key: "offices",
        eyebrow: "Workspaces",
        title: "Non-Furnished Offices",
        tag: "First floor · Offices 101–105",
        copy: "Five non-furnished offices on the first floor, arranged around a central corridor with lift access, terraces and dedicated washrooms.",
        image: "/projects/lake-view-apartments-office-2.jpg",
        href: "#floor-plans",
        cta: "View Office Plan",
    },
    {
        key: "commercial",
        eyebrow: "Retail & Dining",
        title: "Commercial Spaces",
        tag: "Lower ground & ground · L.G-01–L.G-06, G-01–G-06",
        copy: "Twelve commercial halls across the lower ground and ground floors, facing the lake, green area and food court — with a 100 ft main road and parking.",
        image: "/projects/lake-view-apartments-retail-2.jpg",
        href: "#floor-plans",
        cta: "View Commercial Plans",
    },
];

export const lakeViewAmenities = [
    {
        key: "furnished",
        title: "Fully furnished serviced apartment",
        detail: "AC, TV, fridge, washing machine, sofa, dining table, bed, curtains and more — ready to move in.",
    },
    {
        key: "managed",
        title: "Fully managed by the company",
        detail: "Rentals are professionally managed, with rental income shared with owners.",
    },
];

export const lakeViewFacilities: { name: string; icon: string }[] = [
    { name: "Security cameras", icon: "cctv" },
    { name: "Smoke & heat detectors", icon: "flame" },
    { name: "24-hour lift", icon: "elevator" },
    { name: "Housekeeping", icon: "sparkles" },
    { name: "Room service", icon: "bell" },
    { name: "Emergency stairs", icon: "stairs" },
    { name: "Wide stairs", icon: "stairs" },
    { name: "High-speed internet", icon: "wifi" },
    { name: "Water & electricity", icon: "droplets" },
    { name: "Airport pick & drop", icon: "plane" },
];

export const lakeViewFloorPlans = [
    {
        title: "Lower Ground Floor",
        tag: "Commercial",
        area: "2,700 sq ft",
        units: "L.G-01 to L.G-06",
        note: "Six commercial halls served by a central corridor, lift lobby, 9 ft wide passage and parking.",
        image: "/projects/lake-view-apartments-floor-lower-ground.jpg",
        alt: "Lake View Apartments lower ground floor plan — commercial spaces L.G-01 to L.G-06, covered area 2,700 sq ft including walls",
    },
    {
        title: "Ground Floor",
        tag: "Commercial",
        area: "2,700 sq ft",
        units: "G-01 to G-06",
        note: "Six lake-facing commercial spaces with a 9 ft wide passage and direct access from the 100 ft main road.",
        image: "/projects/lake-view-apartments-floor-ground.jpg",
        alt: "Lake View Apartments ground floor plan — commercial spaces G-01 to G-06, covered area 2,700 sq ft including walls",
    },
    {
        title: "First Floor",
        tag: "Offices",
        area: "2,832.31 sq ft",
        units: "Offices 101–105",
        note: "Non-furnished office spaces with waiting areas, CEO rooms, terraces, washrooms and a central 7 ft corridor.",
        image: "/projects/lake-view-apartments-floor-first.jpg",
        alt: "Lake View Apartments first floor plan — non-furnished offices 101 to 105, covered area 2,832.31 sq ft including walls",
    },
    {
        title: "Second to Fifth Floor",
        tag: "Furnished Studios",
        area: "2,819.3 sq ft",
        units: "Studios 201–206",
        note: "Six fully furnished studio apartments per floor, each with a terrace, bath, kitchenette and lift access.",
        image: "/projects/lake-view-apartments-floor-second-fifth.jpg",
        alt: "Lake View Apartments second to fifth floor plan — furnished studio apartments 201 to 206, covered area 2,819.3 sq ft including walls",
    },
    {
        title: "Sixth Floor",
        tag: "Furnished Studios",
        area: "2,828.50 sq ft",
        units: "Studios 601–606",
        note: "Six furnished studio apartments on the top floor with terraces and open views on both sides.",
        image: "/projects/lake-view-apartments-floor-sixth.jpg",
        alt: "Lake View Apartments sixth floor plan — furnished studio apartments 601 to 606, covered area 2,828.50 sq ft including walls",
    },
];

export const lakeViewInteriors = [
    {
        title: "Building Corridors",
        eyebrow: "Inside the Residences",
        image: "/projects/lake-view-apartments-corridors.jpg",
        copy: "Fully furnished and finished to a single, coherent standard — a palette of warm wood, stone, brass and soft neutrals chosen to feel calm in daylight and intimate at night.",
        points: [
            { label: "Floor-to-ceiling glazing", detail: "the lake becomes part of every room" },
            { label: "Designer lighting", detail: "layered warm schemes throughout" },
            { label: "Premium finishes", detail: "stone worktops, wood floors, brass detailing" },
        ],
    },
    {
        title: "Bedrooms & Comfort",
        eyebrow: "Rest & Retreat",
        image: "/projects/lake-view-apartments-bedroom.jpg",
        copy: "The bedroom is the quietest room in the apartment — soft textures, blackout-ready drapery and windows that open to the morning shimmer of the lake.",
        points: [
            { label: "Master suites", detail: "with wardrobe storage" },
            { label: "Lake-facing view", detail: "in every room" },
            { label: "Climate control", detail: "in every bedroom" },
            { label: "Private balcony", detail: "offering panoramic views" },
        ],
    },
    {
        title: "Living Area",
        eyebrow: "The Heart of the Home",
        image: "/projects/lake-view-apartments-living.jpg",
        copy: "Open-plan living and dining spaces flow toward the glass, so the lake is present from the sofa, the table and the kitchen island.",
        points: [
            { label: "Open plan", detail: "one continuous social space" },
            { label: "Lake-facing", detail: "dining with a horizon view" },
            { label: "Generous proportions", detail: "room for quiet evenings and full-house gatherings" },
        ],
    },
    {
        title: "Kitchen & Bathrooms",
        eyebrow: "Everyday Luxury",
        image: "/projects/lake-view-apartments-kitchen.jpg",
        secondaryImage: "/projects/lake-view-apartments-bath.jpg",
        copy: "Stone worktops, integrated appliances and brass detailing in the kitchen; book-matched marble, walk-in showers and warm backlit mirrors in the bathrooms.",
        points: [
            { label: "The kitchen", detail: "stone worktops, integrated appliances and brass detailing — made for real cooking and easy entertaining." },
            { label: "The bathrooms", detail: "book-matched marble, walk-in showers and warm backlit mirrors — a spa ritual, every day." },
        ],
    },
];

export const lakeViewLocation = {
    minutes: [
        { value: "5 min", label: "New Islamabad International Airport" },
        { value: "3 min", label: "Lahore–Peshawar Motorway" },
        { value: "2 min", label: "Srinagar Highway / Airport Road" },
    ],
    lake: "73.50 Kanal",
    lakeSqYards: "36,750 sq. yards",
    points: [
        { title: "Lake-front address", copy: "The building faces a 73.5 Kanal (36,750 sq. yards) lake, green area and food court." },
        { title: "Open views", copy: "Front and back open views; the back side overlooks One Kanal houses." },
        { title: "Wide roads", copy: "A 100 ft main road and a 15 ft wide passage at the back." },
        { title: "Hotels nearby", copy: "Rotana Hotel, DoubleTree by Hilton and Radisson Blu in the society on Srinagar Highway." },
        { title: "Established neighbours", copy: "Two minutes from Flete's Residences, which is already operational." },
        { title: "Gateway to the North", copy: "Travellers fly into Islamabad and drive onward to Naran, Kaghan, Kalam, Swat, Chitral, Gilgit, Malam Jabba, Murree and Kashmir." },
        { title: "Preferred stay", copy: "Travellers choose Top City for its easy access to the airport and highways." },
    ],
};

export const lakeViewInvestment = [
    { title: "Waterfront scarcity", copy: "Lakeside addresses are finite — values are supported by a location that cannot be replicated." },
    { title: "Furnished & rent-ready", copy: "Studios and apartments are delivered ready for the executive rental and short-let market." },
    { title: "Flexible plans", copy: "Structured payment plans are available for early buyers — speak to our sales team for current terms." },
    { title: "Rental income potential", copy: "Fully furnished studios offer opportunities to generate rental income through short-term and long-term leasing, subject to market demand." },
    { title: "Capital appreciation potential", copy: "Invest in a distinctive lakeside destination with potential for long-term property value growth." },
    { title: "Prime location advantage", copy: "Enjoy the value of a strategic location with convenient access to key destinations and lifestyle attractions." },
    { title: "Serviced living experience", copy: "A modern lifestyle combining furnished accommodation, comfort and convenient living services." },
    { title: "Exclusive ownership opportunity", copy: "Secure your place in a distinctive lakeside development with limited availability." },
];

export const lakeViewDelivered = [
    { name: "Rahat Arcade", location: "B-17, Islamabad" },
    { name: "Rahat Heights FMC", location: "B-17, Islamabad" },
    { name: "Rahat Homes", location: "Faisal Town, Islamabad" },
    { name: "Rahat Villa", location: "D-12, Islamabad" },
    { name: "Hunza House", location: "E-18, Islamabad" },
    { name: "Smart One Heights", location: "Bahria Enclave, Islamabad" },
    { name: "Smart One Heights II", location: "Bahria Enclave, Islamabad" },
    { name: "Rahat Heights II", location: "Kharian" },
];

export const lakeViewLeadership = [
    {
        name: "Syed Amir Ali Shah",
        role: "Founder & C.E.O",
        copy: "Founded Rahat Associates in 2012 and led its evolution from brokerage into real estate development. He guides strategic planning, market analysis and relationships with investors, partners and stakeholders.",
    },
    {
        name: "Mudasar Hussain Shah",
        role: "Managing Director",
        copy: "An ACCA-qualified professional with banking and finance experience in the United Arab Emirates. He leads project design, finishing and sales, drawing on international practices to improve build quality and the customer experience.",
    },
];

export const lakeViewBrochureNote =
    "Information, renderings, plans and figures on this page are summarised from the developer brochure supplied by Rahat Associates and are indicative. Pricing, payment plans and availability are on request and require current confirmation through SAFIZ MARKETING.";
