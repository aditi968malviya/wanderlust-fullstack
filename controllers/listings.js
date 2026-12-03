const Listing = require("../models/listing.js");

const LISTINGS_PER_PAGE = 9;

// Helper: escape special regex chars from user input
const escapeRegex = (str) => str.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET /listings
module.exports.index = async (req, res) => {
    const {
        search    = "",
        country   = "",
        state     = "",
        city      = "",
        minPrice  = "",
        maxPrice  = "",
        propertyType = "",
        page      = 1,
    } = req.query;

    const currentPage = parseInt(page) || 1;

    // ── Build safe MongoDB filter ──────────────────────────────────────────────
    const filter = {};

    // Full-text search: title, location, city, state, country
    if (search.trim()) {
        const esc = escapeRegex(search);
        filter.$or = [
            { title:    { $regex: esc, $options: "i" } },
            { location: { $regex: esc, $options: "i" } },
            { city:     { $regex: esc, $options: "i" } },
            { state:    { $regex: esc, $options: "i" } },
            { country:  { $regex: esc, $options: "i" } },
        ];
    }

    if (country.trim()) {
        filter.country = { $regex: `^${escapeRegex(country)}$`, $options: "i" };
    }
    if (state.trim()) {
        filter.state = { $regex: `^${escapeRegex(state)}$`, $options: "i" };
    }
    if (city.trim()) {
        filter.city = { $regex: `^${escapeRegex(city)}$`, $options: "i" };
    }
    if (propertyType.trim() && propertyType !== "All") {
        filter.propertyType = propertyType;
    }

    // Price range
    if (minPrice !== "" || maxPrice !== "") {
        filter.price = {};
        if (minPrice !== "" && !isNaN(Number(minPrice))) filter.price.$gte = Number(minPrice);
        if (maxPrice !== "" && !isNaN(Number(maxPrice))) filter.price.$lte = Number(maxPrice);
    }

    // ── Pagination ─────────────────────────────────────────────────────────────
    const totalListings = await Listing.countDocuments(filter);
    const totalPages    = Math.ceil(totalListings / LISTINGS_PER_PAGE) || 1;
    const safePage      = Math.min(Math.max(currentPage, 1), totalPages);

    const allListings = await Listing.find(filter)
        .skip((safePage - 1) * LISTINGS_PER_PAGE)
        .limit(LISTINGS_PER_PAGE)
        .lean();

    // ── Dropdown option data ───────────────────────────────────────────────────
    const countries      = (await Listing.distinct("country")).filter(Boolean).sort();
    const states         = (await Listing.distinct("state")).filter(Boolean).sort();
    const cities         = (await Listing.distinct("city")).filter(Boolean).sort();
    const propertyTypes  = ["Hotel", "Villa", "Apartment", "Cottage", "Resort", "Homestay", "Hostel", "Other"];

    // ── Map data: all matching listings that have valid coords ─────────────────
    const mapListings = allListings.filter(
        (l) => l.latitude != null && l.longitude != null
    );

    res.render("listings/index", {
        allListings,
        mapListings,
        countries,
        states,
        cities,
        propertyTypes,
        search,
        country,
        state,
        city,
        minPrice,
        maxPrice,
        propertyType,
        currentPage: safePage,
        totalPages,
        totalListings,
    });
};

// GET /listings/new
module.exports.renderNewForm = (req, res) => {
    res.render("listings/new");
};

// GET /listings/:id
module.exports.show = async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id)
        .populate({ path: "reviews", populate: { path: "author" } })
        .populate("owner");

    if (!listing) {
        req.flash("error", "Listing you requested does not exist.");
        return res.redirect("/listings");
    }
    res.render("listings/show", { listing });
};

// POST /listings
module.exports.createListing = async (req, res) => {
    const listingData = { ...req.body.listing };
    if (!listingData.propertyType) {
        listingData.propertyType = "Other";
    }
    if (!listingData.image || !listingData.image.url || !listingData.image.url.trim()) {
        delete listingData.image;
    }
    const newListing = new Listing(listingData);
    newListing.owner = req.user._id;
    await newListing.save();
    req.flash("success", "New listing created successfully!");
    res.redirect("/listings");
};

// GET /listings/:id/edit
module.exports.renderEditForm = async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing you requested does not exist.");
        return res.redirect("/listings");
    }
    res.render("listings/edit", { listing });
};

// PUT /listings/:id
module.exports.updateListing = async (req, res) => {
    const { id } = req.params;
    const listingData = { ...req.body.listing };
    if (!listingData.propertyType) {
        listingData.propertyType = "Other";
    }
    if (!listingData.image || !listingData.image.url || !listingData.image.url.trim()) {
        delete listingData.image;
    }
    await Listing.findByIdAndUpdate(id, listingData);
    req.flash("success", "Listing updated successfully!");
    res.redirect(`/listings/${id}`);
};

// DELETE /listings/:id
module.exports.destroyListing = async (req, res) => {
    const { id } = req.params;
    await Listing.findByIdAndDelete(id);
    req.flash("success", "Listing deleted.");
    res.redirect("/listings");
};
