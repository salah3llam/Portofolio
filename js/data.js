// All videos pulled from salah3llam.myportfolio.com (Adobe CCV player ids).
// Posters live in assets/posters/<id>.jpg; the player only loads when someone opens a video.
window.SA_DATA = {
  // Taken off the site 2026-12-05 at Salah's request (their logos stay in clients): Maybelline Heo2XRDHV6y,
  // CUPRA Lmpf8SDYZWa, Fortinet 4qVcSvuTZaM, Yango Play 9u9CWovgkAD (events), McVitie's 92gBTZoMunS (ads);
  // then (same day) VERS 4ogcma7C6hL, the vertical ARCFOX HCGg4S88Hco, and Layalina by Cairo 24 at Giza Palace
  // 7TUQchieDaE. Staying on purpose: the landscape ARCFOX BSMaWUUw9B3 and The Grand Layalina iftar 5BysCVqb7Jk.
  // Their posters/frames below and in assets/ are kept, so putting one back = adding its id to its category.
  categories: [
    { key: "events",   label: "Events",   code: "EVT", ids: ["5TUx_ShBn94","BSMaWUUw9B3","FiFXcoA7WyI","6qyxdmdRgga","F3b3pHtra_n","5BysCVqb7Jk","CUWWChKn_BJ","CgZfI3dz5CF","8QA4E_nhJrB","7PYuDh7LSAK","Py4UqYvdMQa"] },
    { key: "concerts", label: "Concerts", code: "CNC", ids: ["UZjAwuWGojx","FyDqFRP8irb","Kk-IqsiRdCW"] },
    { key: "products", label: "Products", code: "PRD", ids: ["JsPBZTJ9aFY","FfPbPQaYhy3","UX8cs_ctRrZ","HN_Fs73br6I","ILmS2qSnpXj","SFLdyGjFzF6","VvPaLHgTT2s","IvcmZQhoieY","CpIDefNHDv3","3tZgGPvhPQ8","ReBsdPrHFEI","9k6XFNCF8ch","AvYtiHEowbU","SBJsDIoZVYi","EEtPvJsCPke","FVFQ_gR7pNr","NdIZw4x8gQ8","LFgmXnF2Bpc","PqkYTcqqU_Q"] },
    { key: "ads",      label: "Ads",      code: "ADS", ids: ["MhE34DQGNCF","GHWbRBQn9-x","DN_5y2MLfRG","82mpenR2NDK","8fD6ZcQsduG"] },
    { key: "restaurants", label: "Restaurants", code: "RST", ids: ["U7y4bE5kypd","2yoEgDRivMc","5pwFgQuJ5zU","-IQbIQxEf_x","UbMqgRZx65u","5i8M_QQpMZu"] },
    { key: "hotels",   label: "Hotels",   code: "HTL", ids: ["AEIrZoHS4rt","BU8nB98hUvz","LdFR63nZf_W","CuoHXa_Xisv","AoG2KgMAd4a","CiiiI8dsQxX"] },
    { key: "gym",      label: "Gym",      code: "GYM", ids: ["5y3gtQFCkeJ","Ew_MeMwSrYS","6hMxutRIYDH"] },
    { key: "teasers",  label: "Teasers",  code: "TSR", ids: ["Rh-SIbDPHoj","KT-sJwNC3zB","SsmpZNaSnQv","BvoHsPSTRri","QjqRCIvSY88","LeEpEDyvrWa","RFg6gKvgWji","GuJriFqGRua","4Dgg2ZbYULM"] },
    { key: "films",    label: "Short Film & Music", code: "FLM", ids: ["UDZefZZIphb","RV_Y7KHBD-o","DcZjJ-3BB4R","6y4RC-CXtxj"] }
  ],
  // Clients, biggest names first (global brands, then Egypt's big names, then local brands).
  // Logos live in assets/clients/<slug>.png (or .svg) and replace the text automatically; logo: false keeps the name.
  clients: [
    { name: "Nestlé", slug: "nestle", tag: "FMCG" },
    { name: "Nissan", slug: "nissan", tag: "Automotive" },
    { name: "Maybelline", slug: "maybelline", tag: "Beauty" },
    { name: "McVitie's", slug: "mcvities", tag: "FMCG" },
    { name: "Birkenstock", slug: "birkenstock", tag: "Footwear" },
    { name: "Conrad Hotels", slug: "conrad", tag: "Hospitality" },
    { name: "البنك الأهلي المصري", sub: "NBE", slug: "nbe", tag: "Banking", ar: true },
    { name: "Emirates NBD", sub: "بنك الإمارات دبي الوطني", slug: "emirates-nbd", tag: "Banking" },
    { name: "Gold's Gym", slug: "golds-gym", tag: "Fitness" },
    { name: "CUPRA", slug: "cupra", tag: "Automotive" },
    { name: "Guy Laroche", slug: "guy-laroche", tag: "Menswear" },
    { name: "Hechter Paris", slug: "hechter-paris", tag: "Fashion" },
    { name: "Yango Play", slug: "yango-play", tag: "Streaming" },
    { name: "ARCFOX", slug: "arcfox", tag: "Automotive" },
    { name: "Somabay", slug: "somabay", tag: "Destination" },
    { name: "أسد", sub: "ASAD — THE FILM", slug: "asad", tag: "Cinema", ar: true },
    { name: "Triumph Hotel", slug: "triumph", tag: "Hospitality" },
    { name: "Cairo Design Week", slug: "cairo-design-week", logo: false, tag: "Design" },
    { name: "Arafa", slug: "arafa", tag: "Fashion" },
    { name: "LA7 Gym", slug: "la7-gym", tag: "Fitness" },
    { name: "نص التانك المليان", slug: "nos-el-tank", logo: false, tag: "TV Show", ar: true },
    { name: "Mazloum Home", slug: "mazloum-home", tag: "Furniture" },
    { name: "Mazloum Tiles", slug: "mazloum-tiles", tag: "Tiles" },
    { name: "Guezira Plaza", slug: "guezira-plaza", tag: "Mall" },
    { name: "Balbaa", slug: "balbaa", tag: "Grills & seafood" },
    { name: "Raw Plus", slug: "raw-plus", tag: "Coffee" },
    { name: "Suit Shop", slug: "suit-shop", tag: "Menswear" },
    { name: "ZAK", slug: "zak", tag: "Men's grooming" },
    { name: "Nutshell", slug: "nutshell", tag: "Lifestyle" },
    { name: "Linah Farms", slug: "linah-farms", tag: "Agriculture" },
    { name: "Not Toys", slug: "not-toys", tag: "Art toys" },
    { name: "Qore", slug: "qore", tag: "Real estate" },
    { name: "NARA Developments", slug: "nara", tag: "Real estate" },
    { name: "Unplugged by Camouflé", slug: "unplugged", tag: "Lifestyle" },
    { name: "Amira El Dahshory", slug: "amira-el-dahshory", tag: "Design" },
    { name: "هُنّ", sub: "Honna", slug: "honna", tag: "Lifestyle", ar: true },
    { name: "Heba Linens", slug: "heba-linens", tag: "Home linens" },
    { name: "Nexus", slug: "nexus", tag: "Fitness" }
  ],
  // poster size [width, height] + average colour (shown while the poster loads)
  posters: {"-IQbIQxEf_x":[540,960,"#3d2923"],"2yoEgDRivMc":[540,960,"#9c7e64"],"3tZgGPvhPQ8":[540,960,"#865649"],"4Dgg2ZbYULM":[540,960,"#90887d"],"4ogcma7C6hL":[960,540,"#241150"],"4qVcSvuTZaM":[960,540,"#6b6659"],"5BysCVqb7Jk":[960,540,"#57392d"],"5TUx_ShBn94":[960,540,"#53352d"],"5i8M_QQpMZu":[540,960,"#53443b"],"5pwFgQuJ5zU":[540,960,"#3d150e"],"5y3gtQFCkeJ":[540,960,"#555953"],"6hMxutRIYDH":[540,960,"#313031"],"6qyxdmdRgga":[960,540,"#8e9298"],"6y4RC-CXtxj":[960,540,"#2f323c"],"7PYuDh7LSAK":[540,960,"#151724"],"7TUQchieDaE":[540,960,"#3a3333"],"82mpenR2NDK":[960,540,"#434d52"],"8QA4E_nhJrB":[540,960,"#94877f"],"8fD6ZcQsduG":[960,540,"#554e44"],"92gBTZoMunS":[960,540,"#a69689"],"9k6XFNCF8ch":[540,960,"#968a85"],"9u9CWovgkAD":[540,960,"#47413c"],"AEIrZoHS4rt":[960,540,"#736d68"],"AoG2KgMAd4a":[540,960,"#58453a"],"AvYtiHEowbU":[540,960,"#d7d1d1"],"BSMaWUUw9B3":[960,542,"#242257"],"BU8nB98hUvz":[960,540,"#463426"],"BvoHsPSTRri":[540,960,"#735f5c"],"CUWWChKn_BJ":[960,540,"#2e486f"],"CgZfI3dz5CF":[540,960,"#242231"],"CiiiI8dsQxX":[540,960,"#372626"],"CpIDefNHDv3":[540,960,"#909073"],"CuoHXa_Xisv":[540,960,"#51443a"],"DN_5y2MLfRG":[960,540,"#ae9ea2"],"DcZjJ-3BB4R":[960,540,"#413c35"],"EEtPvJsCPke":[540,960,"#775c55"],"Ew_MeMwSrYS":[540,960,"#939393"],"F3b3pHtra_n":[960,540,"#514241"],"FVFQ_gR7pNr":[540,960,"#9f7e79"],"FfPbPQaYhy3":[540,960,"#7e6950"],"FiFXcoA7WyI":[960,540,"#221f24"],"FyDqFRP8irb":[540,960,"#78756c"],"GHWbRBQn9-x":[960,540,"#434233"],"GuJriFqGRua":[540,960,"#5a4d39"],"HCGg4S88Hco":[540,960,"#2c2d31"],"HN_Fs73br6I":[540,960,"#6f4a41"],"Heo2XRDHV6y":[960,542,"#b76677"],"ILmS2qSnpXj":[540,960,"#45392b"],"IvcmZQhoieY":[540,960,"#9ca883"],"JsPBZTJ9aFY":[960,540,"#272321"],"KT-sJwNC3zB":[540,960,"#534942"],"Kk-IqsiRdCW":[540,960,"#8a6e59"],"LFgmXnF2Bpc":[540,960,"#8b7c9a"],"LdFR63nZf_W":[540,960,"#847a64"],"LeEpEDyvrWa":[540,960,"#9c7b68"],"Lmpf8SDYZWa":[960,540,"#5d4e37"],"MhE34DQGNCF":[960,540,"#5c5c5c"],"NdIZw4x8gQ8":[540,960,"#4a4948"],"PqkYTcqqU_Q":[540,960,"#684442"],"Py4UqYvdMQa":[540,960,"#2d2a2b"],"QjqRCIvSY88":[960,540,"#422d1f"],"RFg6gKvgWji":[540,960,"#747e79"],"RV_Y7KHBD-o":[960,540,"#0d010a"],"ReBsdPrHFEI":[540,960,"#492d29"],"Rh-SIbDPHoj":[540,960,"#4e3c3b"],"SBJsDIoZVYi":[540,960,"#382e3b"],"SFLdyGjFzF6":[540,960,"#190c03"],"SsmpZNaSnQv":[540,960,"#524364"],"U7y4bE5kypd":[540,960,"#725337"],"UDZefZZIphb":[960,542,"#0d1b22"],"UX8cs_ctRrZ":[540,960,"#967167"],"UZjAwuWGojx":[960,540,"#1e1018"],"UbMqgRZx65u":[540,960,"#7f533b"],"VvPaLHgTT2s":[540,960,"#765a47"]},
  // a few real frames from each video (their times in seconds): the cards cut between them like an edit
  frames: {"-IQbIQxEf_x":[6.38,24.23,30.24,36.08,42.33],"2yoEgDRivMc":[0.94,2.58,7.5,9.14,10.78],"3tZgGPvhPQ8":[1.87,5.15,8.42,11.7,21.53],"4Dgg2ZbYULM":[6.0,18.1,24.47,30.07,36.43],"4ogcma7C6hL":[6.17,18.39,36.16,48.21,54.05],"4qVcSvuTZaM":[6.21,18.1,24.02,36.04,66.4],"5BysCVqb7Jk":[12.18,24.4,36.16,42.42,48.3],"5TUx_ShBn94":[6.42,30.07,36.24,48.3,60.14],"5i8M_QQpMZu":[1.46,4.02,6.58,9.13,14.25],"5pwFgQuJ5zU":[6.42,12.39,36.45,42.29,48.09],"5y3gtQFCkeJ":[5.93,9.7,13.47,21.02,24.79],"6hMxutRIYDH":[2.55,7.0,20.37,24.82,29.28],"6qyxdmdRgga":[6.17,12.35,18.06,24.4,42.0],"6y4RC-CXtxj":[6.42,30.41,54.3,84.13,108.15],"7PYuDh7LSAK":[1.55,4.26,6.97,9.68,15.1],"7TUQchieDaE":[6.41,12.45,17.98,24.12,30.03],"82mpenR2NDK":[6.26,12.35,24.02,29.99,36.24],"8QA4E_nhJrB":[7.75,10.76,13.77,16.79,19.8],"8fD6ZcQsduG":[24.15,60.35,72.2,90.05,108.32],"92gBTZoMunS":[18.33,24.21,36.42,48.42,54.42],"9k6XFNCF8ch":[2.46,6.77,11.08,15.39,19.7],"9u9CWovgkAD":[2.81,7.72,17.54,22.45,27.36],"AEIrZoHS4rt":[6.42,30.16,42.38,54.01,66.4],"AoG2KgMAd4a":[1.36,3.73,8.49,10.86,13.24],"AvYtiHEowbU":[0.86,2.36,3.86,5.36,9.86],"BSMaWUUw9B3":[6.21,12.33,30.17,36.12,48.04],"BU8nB98hUvz":[1.24,3.4,5.57,7.74,9.9],"BvoHsPSTRri":[6.26,12.05,24.11,30.2,48.05],"CUWWChKn_BJ":[6.26,12.01,36.12,42.29,48.21],"CgZfI3dz5CF":[12.39,24.11,36.08,48.26,60.39],"CiiiI8dsQxX":[1.19,3.28,5.38,7.47,9.56],"CpIDefNHDv3":[1.2,5.42,9.64,11.74,13.85],"CuoHXa_Xisv":[1.24,3.4,5.57,7.74,9.9],"DN_5y2MLfRG":[6.34,24.4,30.24,48.42,54.39],"DcZjJ-3BB4R":[6.17,48.21,90.42,132.17,222.26],"EEtPvJsCPke":[4.01,6.56,11.66,14.22,16.77],"Ew_MeMwSrYS":[0.83,2.28,3.74,5.19,6.65],"F3b3pHtra_n":[2.89,12.99,23.09,28.14,33.19],"FVFQ_gR7pNr":[1.03,2.83,6.42,8.22,10.02],"FfPbPQaYhy3":[6.09,12.22,18.18,23.98,42.13],"FiFXcoA7WyI":[6.13,18.33,60.1,78.1,90.27],"FyDqFRP8irb":[2.66,7.32,16.64,21.3,25.96],"GHWbRBQn9-x":[6.17,30.24,36.2,48.09,54.3],"GuJriFqGRua":[6.42,60.44,72.36,90.26,108.07],"HCGg4S88Hco":[12.38,18.38,24.21,30.0,42.0],"HN_Fs73br6I":[1.35,3.73,8.47,10.84,13.21],"Heo2XRDHV6y":[6.17,12.35,24.11,36.33,48.01],"ILmS2qSnpXj":[1.15,3.17,5.18,9.21,11.22],"IvcmZQhoieY":[2.32,10.44,14.49,18.55,26.67],"JsPBZTJ9aFY":[6.42,12.18,18.14,24.4,30.36],"KT-sJwNC3zB":[2.17,9.76,13.56,17.35,21.15],"Kk-IqsiRdCW":[6.42,12.35,18.31,24.27,30.24],"LFgmXnF2Bpc":[1.27,3.51,5.74,10.2,12.43],"LdFR63nZf_W":[6.3,12.1,24.07,30.41,36.2],"LeEpEDyvrWa":[6.04,12.45,18.22,24.22,30.16],"Lmpf8SDYZWa":[6.07,18.12,48.11,60.39,78.08],"MhE34DQGNCF":[6.42,12.39,24.32,48.05,54.35],"NdIZw4x8gQ8":[1.22,5.5,7.63,9.77,11.91],"PqkYTcqqU_Q":[1.21,5.45,7.57,9.69,11.81],"Py4UqYvdMQa":[2.36,6.49,10.62,14.74,23.0],"QjqRCIvSY88":[2.11,5.79,9.47,13.16,20.53],"RFg6gKvgWji":[6.13,12.3,18.14,24.15,36.29],"RV_Y7KHBD-o":[6.42,36.29,60.14,84.0,114.41],"ReBsdPrHFEI":[5.07,8.29,11.51,14.73,21.18],"Rh-SIbDPHoj":[2.16,5.93,9.7,13.47,21.02],"SBJsDIoZVYi":[6.21,12.14,18.44,24.32,30.41],"SFLdyGjFzF6":[6.42,30.2,48.21,60.27,84.08],"SsmpZNaSnQv":[2.61,7.18,11.76,16.33,20.9],"U7y4bE5kypd":[12.18,24.27,30.2,36.29,48.09],"UDZefZZIphb":[6.0,102.0,144.0,192.0,240.0],"UX8cs_ctRrZ":[1.39,3.84,8.72,11.16,13.6],"UZjAwuWGojx":[18.35,30.16,42.33,54.26,66.15],"UbMqgRZx65u":[1.19,3.27,5.35,7.42,9.5],"VvPaLHgTT2s":[4.84,7.93,11.01,14.09,17.18]},
  // the portal monitor's teaser: the strongest frames of the landscape films, in cut order ("id-n" = frame n, "id" = poster)
  teaser: ["82mpenR2NDK-1", "UZjAwuWGojx-4", "6y4RC-CXtxj-3", "AEIrZoHS4rt-4", "JsPBZTJ9aFY-2", "QjqRCIvSY88-5", "8fD6ZcQsduG-4", "DcZjJ-3BB4R-1", "BU8nB98hUvz-4", "5BysCVqb7Jk-1", "RV_Y7KHBD-o-5", "DN_5y2MLfRG", "5TUx_ShBn94-4", "UDZefZZIphb-5", "GHWbRBQn9-x-1", "6qyxdmdRgga-4", "MhE34DQGNCF-5", "BSMaWUUw9B3-4", "CUWWChKn_BJ-1", "F3b3pHtra_n-5", "FiFXcoA7WyI-4", "82mpenR2NDK-3", "UZjAwuWGojx-3", "6y4RC-CXtxj-1", "AEIrZoHS4rt-2", "JsPBZTJ9aFY-4", "QjqRCIvSY88-2", "8fD6ZcQsduG-1", "DcZjJ-3BB4R-4", "BU8nB98hUvz-5", "5BysCVqb7Jk-3", "RV_Y7KHBD-o-3", "DN_5y2MLfRG-3", "5TUx_ShBn94-1", "UDZefZZIphb-4", "GHWbRBQn9-x-3", "6qyxdmdRgga-2", "MhE34DQGNCF-1", "BSMaWUUw9B3", "CUWWChKn_BJ", "F3b3pHtra_n-1", "FiFXcoA7WyI-2"],
  // posters and frames are WebP: sharp, light, and decoded the same simple way by every browser and phone
  poster: (id) => `assets/posters/${id}.webp`,
  frame: (id, n) => `assets/frames/${id}-${n}.webp`,
  embed: (id) => `https://www-ccv.adobe.io/v1/player/ccv/${id}/embed?bgcolor=%23000000&lazyLoading=true&api_key=BehancePro2View`,
  contact: {
    email: "salahallam2003@gmail.com",
    whatsapp: "201102200230",                       // international format, no + (empty = the button falls back to email)
    instagramDm: "https://ig.me/m/salah3llam",
    instagram: "https://www.instagram.com/salah3llam",
    linkedin: "http://www.linkedin.com/in/salah-allam-540310379"
  }
};
