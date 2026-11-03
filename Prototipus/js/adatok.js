// Mezek, szövegek és a tiltott szavak listája.
// A valódi oldalon ezek a backend REST API felől jönnek majd.

const MEZEK = [
    { id: 1, short: "#FFFFFF", zokni: "#1E8E3E", csapat: "Ferencváros", rov: "FTC", liga: "NB I", tipus: "home", szezon: "2025/26", ar: 24990, szin: "#1E8E3E", szegely: "#FFFFFF",
      nev: { en: "Ferencváros Home Shirt", hu: "Ferencváros hazai mez" } },
    { id: 2, short: "#C8102E", zokni: "#C8102E", csapat: "Liverpool", rov: "LIV", liga: "Premier League", tipus: "home", szezon: "2025/26", ar: 34990, szin: "#C8102E", szegely: "#FFFFFF",
      nev: { en: "Liverpool Home Shirt", hu: "Liverpool hazai mez" } },
    { id: 3, short: "#FFFFFF", zokni: "#FFFFFF", csapat: "Real Madrid", rov: "RMA", liga: "La Liga", tipus: "home", szezon: "2025/26", ar: 36990, szin: "#FFFFFF", szegely: "#1B2A5B",
      nev: { en: "Real Madrid Home Shirt", hu: "Real Madrid hazai mez" } },
    { id: 4, short: "#111111", zokni: "#FDE100", csapat: "Dortmund", rov: "BVB", liga: "Bundesliga", tipus: "home", szezon: "2025/26", ar: 32990, szin: "#FDE100", szegely: "#111111",
      nev: { en: "Dortmund Home Shirt", hu: "Dortmund hazai mez" } },
    { id: 5, short: "#FFFFFF", zokni: "#FFFFFF", csapat: "Juventus", rov: "JUV", liga: "Serie A", tipus: "home", szezon: "2025/26", ar: 33990, szin: "#FFFFFF", szegely: "#111111", csikos: true,
      nev: { en: "Juventus Home Shirt", hu: "Juventus hazai mez" } },
    { id: 6, short: "#F2C14E", zokni: "#F2C14E", csapat: "Barcelona", rov: "FCB", liga: "La Liga", tipus: "away", szezon: "2025/26", ar: 34990, szin: "#F2C14E", szegely: "#A50044",
      nev: { en: "Barcelona Away Shirt", hu: "Barcelona idegenbeli mez" } },
    { id: 7, short: "#FFFFFF", zokni: "#6CABDD", csapat: "Manchester City", rov: "MCI", liga: "Premier League", tipus: "home", szezon: "2025/26", ar: 34990, szin: "#6CABDD", szegely: "#FFFFFF",
      nev: { en: "Man. City Home Shirt", hu: "Man. City hazai mez" } },
    { id: 8, short: "#FFFFFF", zokni: "#1E8E3E", csapat: "Magyarország", rov: "HUN", liga: "Retro", tipus: "retro", szezon: "1954", ar: 19990, szin: "#CE2939", szegely: "#FFFFFF",
      nev: { en: "Retro Hungary Shirt", hu: "Retro Magyarország mez" } },
];

const MERETEK = ["S", "M", "L", "XL", "XXL"];
const FELIRAT_AR = 4990;

const SZOVEGEK = {
    en: {
        nav_home: "Home", nav_shirts: "Shirts", nav_3d: "3D Try On", search_ph: "Search teams, shirts",
        hero_1: "Try it on before", hero_2: "you buy it", hero_text: "Pick a shirt, add your name and see it in 3D.",
        hero_btn: "Try it on in 3D", all_shirts: "All shirts", new_shirts: "New shirts", shirts: "Shirts",
        filter_type: "Type", type_home: "Home", type_away: "Away", type_retro: "Retro", results: "results",
        no_results: "No results", size: "Size", quantity: "Quantity", add_to_cart: "Add to cart",
        view_3d: "View and customize in 3D", printing_info: "Name and number printing", description: "Description",
        desc_text: "Official style shirt for the season, made of breathable fabric. Material: 100% recycled polyester.",
        customize: "Customize shirt", shirt: "Shirt", name_label: "Name (max. 12 letters)", number: "Number",
        print_color: "Print color", font: "Font", font_classic: "Classic", font_modern: "Modern", font_retro: "Retro",
        front: "Front", back: "Back", side: "Side", reset: "Reset", rotate_hint: "Drag to rotate. Scroll to zoom.",
        printing: "Printing", total: "Total", cart: "Cart", cart_empty: "Your cart is empty.", back_to_shirts: "Back to shirts",
        delete: "Delete", summary: "Summary", shipping: "Shipping", checkout: "Go to checkout", no_printing: "no printing",
        added: "Added to cart", pick_size: "Please choose a size", bad_word: "This text contains a word that is not allowed",
        only_letters: "Only letters and spaces are allowed", number_range: "The number must be between 1 and 99",
        loading_3d: "Loading 3D model...", error_3d: "The 3D view could not be loaded. Here is a picture of the shirt instead.",
        checkout_soon: "Checkout is not part of the prototype yet.",
        hero_badge: "Season 2025/26", feat_1: "Live 3D preview", feat_2: "Your name and number", feat_3: "Fast delivery",
        teams: "Popular teams", how_title: "How it works",
        step1_t: "Pick a shirt", step1: "Choose from club, national team and retro shirts.",
        step2_t: "Make it yours", step2: "Add a name and number, then pick the color and font.",
        step3_t: "Try it on in 3D", step3: "Spin it around, check every side, then order it.",
        try_3d: "Try in 3D", spin: "360°", front_img: "Front", back_img: "Back",
    },
    hu: {
        nav_home: "Főoldal", nav_shirts: "Mezek", nav_3d: "3D mezpróba", search_ph: "Keresés csapatra, mezre",
        hero_1: "Próbáld fel, mielőtt", hero_2: "megveszed", hero_text: "Válaszd ki a mezt, írd rá a neved, és nézd meg 3D-ben.",
        hero_btn: "Próbáld fel 3D-ben", all_shirts: "Összes mez", new_shirts: "Új mezek", shirts: "Mezek",
        filter_type: "Típus", type_home: "Hazai", type_away: "Idegenbeli", type_retro: "Retro", results: "találat",
        no_results: "Nincs találat", size: "Méret", quantity: "Darabszám", add_to_cart: "Kosárba",
        view_3d: "Megnézem és szerkesztem 3D-ben", printing_info: "Név és szám felirat", description: "Leírás",
        desc_text: "Szezonális mez légáteresztő anyagból. Anyaga: 100% újrahasznosított poliészter.",
        customize: "Mez szerkesztése", shirt: "Mez", name_label: "Név (max. 12 betű)", number: "Szám",
        print_color: "Felirat színe", font: "Betűtípus", font_classic: "Klasszikus", font_modern: "Modern", font_retro: "Retro",
        front: "Elöl", back: "Hátul", side: "Oldalt", reset: "Alaphelyzet", rotate_hint: "Forgatás: húzd az egérrel. Nagyítás: görgő.",
        printing: "Felirat", total: "Összesen", cart: "Kosár", cart_empty: "A kosarad üres.", back_to_shirts: "Vissza a mezekhez",
        delete: "Törlés", summary: "Összesítés", shipping: "Szállítás", checkout: "Tovább a pénztárhoz", no_printing: "nincs felirat",
        added: "Hozzáadva a kosárhoz", pick_size: "Válassz méretet", bad_word: "A szöveg nem megengedett szót tartalmaz",
        only_letters: "Csak betű és szóköz lehet benne", number_range: "A szám 1 és 99 között lehet",
        loading_3d: "3D modell betöltése...", error_3d: "A 3D nézetet nem sikerült betölteni, helyette egy kép látszik a mezről.",
        checkout_soon: "A pénztár még nincs benne a prototípusban.",
        hero_badge: "2025/26-os szezon", feat_1: "Élő 3D előnézet", feat_2: "Saját név és szám", feat_3: "Gyors szállítás",
        teams: "Népszerű csapatok", how_title: "Hogyan működik?",
        step1_t: "Válassz mezt", step1: "Klub, válogatott és retro mezek közül választhatsz.",
        step2_t: "Tedd a sajátoddá", step2: "Írd rá a neved és a számod, válassz színt és betűtípust.",
        step3_t: "Próbáld fel 3D-ben", step3: "Forgasd körbe, nézd meg minden oldalról, aztán rendeld meg.",
        try_3d: "3D próba", spin: "360°", front_img: "Elöl", back_img: "Hátul",
    },
};

// Tiltott szavak (angol és magyar). A valódi oldalon ez az adatbázis banned_words táblájában lesz.
const TILTOTT_SZAVAK = [
    "fuck", "shit", "bitch", "asshole", "bastard", "dick", "cunt", "nigger", "whore", "slut",
    "kurva", "geci", "fasz", "picsa", "buzi", "kocsog", "bazmeg", "baszd", "szar", "segg", "ribanc",
];
