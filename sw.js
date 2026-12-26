// Service worker: an installed ChemLab opens from the copy kept on the device, at once, whatever the connection.
//
// A deployed site lists all of its files here with their SHA-256 (scripts/pack.mjs fills in the two lines
// below). Each version is kept whole and apart from the others: a new one is downloaded completely and
// checked, and only then takes over, so a poor connection can never mix half of one with half of another.
// On a development server VERSION is empty: nothing is kept, and every file comes from the server.
const VERSION = '56ce5979e2dc';
const FILES = {
 "css/app.css": "bf8e965a8ae45d436effd2b3b8d58f3486cba1587704162e3239693a5737f6cc",
 "experiments/adv/activation-energy.js": "c268cde1d30e3ac4618b38bf00020ec4918632e4e1aecb414a5e145070180970",
 "experiments/adv/back-titration-antacid.js": "b3218c8db714c9e3bc6564ddf6ca33e65f3a5b78afee93867f4d1a929fdc7229",
 "experiments/adv/boyles-law.js": "891cd8a7f69b3a7eccabdaea99f669cfe16f4e54bb96dc69b650db9b22b1f87e",
 "experiments/adv/buffer-solutions.js": "af88ae761d967943123b91230f631edb6235e8ed0e854202a8f52acaa311b658",
 "experiments/adv/charles-law.js": "5c92fdc4165dae8649510493400e0e31801b11355eefffd90bded1ea2ed4a702",
 "experiments/adv/colorimetry-beer-lambert.js": "561a4def1b54ea3fe0c3a8bcc6ee6a239a42c7eb29a19d0c407bd0a2b6ea0d6b",
 "experiments/adv/electrochemical-cells.js": "887437df1681575a1ce31cd996b131ffbeb2b433e3f49f626f8c25c0bdb3a0d8",
 "experiments/adv/electrolysis-copper-sulfate.js": "cf32687ebbd35fa2985f4f317b51e5c80167772ca17078895f9ab51f349dfca9",
 "experiments/adv/enthalpy-displacement-reaction.js": "4014e2935306be1d6a3dd0abf24a76f604a6e709823c9f12eabde8bb95a7c229",
 "experiments/adv/enthalpy-of-combustion.js": "e8923d902e9cea22c04c4eec8c04e615995b11b046baf47f04a62296774c9b0d",
 "experiments/adv/enthalpy-of-neutralisation.js": "f99a1d925f9927c73a27cd45da0bacf0b6c2ae023905cf1d7504da5d15771c2e",
 "experiments/adv/ester-preparation.js": "98762b560ce605cceff369e626b986ec1f4dc60fb78e5e5b02ea5efa32c042c0",
 "experiments/adv/fractional-distillation.js": "dc6052a01be1a4d4b7193a7e8bbc488e9315f21c5b5f5a8a60e67940c12db7ca",
 "experiments/adv/hydrolysis-of-halogenoalkanes.js": "2908cb7c90d39a7a6f37d3211c2e282b26a817628697aa3096df2f9e784d5381",
 "experiments/adv/iodine-clock.js": "33ce50f24232a0f8f52b6d8995d51063fd0c511f90c4552cd771c3ee147f8ffd",
 "experiments/adv/iodine-thiosulfate-titration.js": "e317c0e9bfdb8e846a5bf0c0edf4953fe5c04de5df53bc99ec609f043f268ebf",
 "experiments/adv/le-chatelier-equilibria.js": "78dc291a1415d6c48d134cfb04a919d76e0e0c0e81dec02a4dce6d9aa848e4e4",
 "experiments/adv/molar-volume-of-gas.js": "ef3a8bdb90bd76e5d9edd74c4578815aa8ee857d2a25cf0f21f6a64cad63eaf7",
 "experiments/adv/organic-functional-group-tests.js": "905dfd277ce7d7dae18e9f07fb90b2e119c1a552ae7e53bb16e2f3fa0081cdc4",
 "experiments/adv/oxidation-of-ethanol.js": "bfa9c0b6d6903fb10480f5e68d07d2be73eb2def95d07fb7196d02d24511052d",
 "experiments/adv/recrystallisation-benzoic-acid.js": "781cc4752b8c6541fc0edbb48a61c666c9c8a0e7adcc27d36cd6f3d294f2394a",
 "experiments/adv/redox-titration-permanganate.js": "5f2179f0ec1170df3cffa95f83951037f15ded3e1c482ce9040babca6d420903",
 "experiments/adv/saponification-soap.js": "0ae865f2725501432a10378c41934f7d402f76ffb06f130822b00023005b486e",
 "experiments/adv/solubility-product.js": "14f0a7e11cab3fa368c79778780d3143655f3c28fa57c4de3d68580e7461d278",
 "experiments/adv/standard-solution.js": "d3fef9445868a563cd292fd8238d0a5d97af4adaaf83e86b5aea2c59ff829ea3",
 "experiments/adv/synthesis-of-aspirin.js": "9d7f135491b823acd42c4f8a036d1044863f33e065676aeb16bdc2bf3738b02c",
 "experiments/adv/transition-metal-complexes.js": "667844e418e0d7c2cabd4169ed2bcb02e650f2cfd66b935f6059f3b428a17a85",
 "experiments/adv/vanadium-oxidation-states.js": "3f31c4b65a5b706b208a9fa173a715973a53442ed877c04d657643f8c12b8368",
 "experiments/adv/weak-acid-ka.js": "88e6b9f78212b2113fa7d1b1d9a1f50962c81ec123bf6066e2428a07a36da317",
 "experiments/hs/acid-base-titration.js": "dc22b116c3d0e5e413d28322415825b970837322f3c15f459495960624ed31bb",
 "experiments/hs/alkali-metals-and-water.js": "834a47e0c1679fa473f006bff0a057c8e6e15b387a70f1b4d6849798adac5be8",
 "experiments/hs/displacement-reactions.js": "58c39619b97c63ed532d82a4df87f8c42727201ba49940aa229c7c3c998fa897",
 "experiments/hs/electrolysis-of-brine.js": "0a811a0fcde5aefc6b4b2ecc8ffff87e859286ec211dd932892edba80b78ca5b",
 "experiments/hs/electrolysis-of-water.js": "a5d7e1cdd59cafcc0035421289b4ed1b7ebb6aaa84977eb7a720959196c358e6",
 "experiments/hs/empirical-formula-magnesium-oxide.js": "7125554919833a5eaeb2e16826b0673edeae436b1f5936e9aec123db7123f5a0",
 "experiments/hs/exothermic-endothermic.js": "6e4ff835a11464edbc53b05893408e61148e3d458c7510f6946207820861d620",
 "experiments/hs/flame-tests.js": "583cd820a28dd80159a1724f170daf0d9fa585808b6bba30eeff65d7ff225a96",
 "experiments/hs/gas-tests.js": "256ee5a6a8cb226aafb0d16e4b44ea48d66d347d065a9949aae1826cd7f20044",
 "experiments/hs/halogen-displacement.js": "0f54ae7bb2798c199fa7eaf9b2f71dedcdce8ee4181ad323b3cdc3243e9ab107",
 "experiments/hs/indicators-and-ph.js": "9a737408cbd41830aa3228d672fda4da572a020d135e6b2166abe48a9d7a5637",
 "experiments/hs/making-a-soluble-salt.js": "3fb149a839ea85231f06a9f1ebf8db6d9854e12271f60e3d21ff39ce0afef8f8",
 "experiments/hs/making-an-insoluble-salt.js": "abb940f341313c7c1111a8bbcbd3d7636cd5018c5df16cc285db2d4d6b05e019",
 "experiments/hs/paper-chromatography.js": "d8d119a7f67c446e75dadcdfc44fdc6995e1ac003eca16138260262dcc5e6605",
 "experiments/hs/rate-catalyst-peroxide.js": "225b91ebb2a8c3ebb473cabfd4972643d228d4693d88c6f48cea33ccfe0e50b1",
 "experiments/hs/rate-marble-chips.js": "74fac5634e9cecdc7891b28bbc58da9b2e99f3e017f4e1105a8954960c94cb16",
 "experiments/hs/rate-thiosulfate.js": "aefcc0ac11c22ef612ea8bf21e055900289e4ef6bc091540f241cb718fde9803",
 "experiments/hs/reactivity-series.js": "b6034be27babc209b6d3e63e5005c4600140ae69e29bf6cc016aba9189f05ce4",
 "experiments/hs/rusting-of-iron.js": "0ecd01725e7fc5ce4b57a25db36ef2de79c0b162dee0297b816d847f53a88efb",
 "experiments/hs/separating-sand-and-salt.js": "4952e89b9f01acfb11a5c6db339b97849e202f53c32fb1b8ab6c27c9cbf15873",
 "experiments/hs/simple-distillation.js": "be27ca03c91ce3538d55267eda67989f28ee9025a6ff242e9e5fd7e0eed2b97a",
 "experiments/hs/testing-for-anions.js": "4197b720cf1c33a89bc9ed4a9ff41a154daaef470c1c6d412425d170b4297b6f",
 "experiments/hs/testing-for-cations.js": "44f484d77f914c55bd06414492239cc2c9002215e06e35db2eb443f6d8d39390",
 "experiments/hs/thermal-decomposition-carbonates.js": "4c97fcb020e968b57b014c45b1a2634c7960ae92a95d12af5b9500cc491ead9b",
 "experiments/hs/water-of-crystallisation.js": "b46925b7073610f14f8c7667f1e1b090b76f969e7184f0379fe5277d5955e115",
 "experiments/index.js": "e4c368b4e61661b79114a60aa35072673f82df508ab1de6a801dae2a687c7621",
 "experiments/uni/acid-base-extraction.js": "c11833ce9e81cdfd406d525071cae82d4264927efbbc6334aaeb106e8a64f410",
 "experiments/uni/adsorption-isotherm.js": "eb3467931a6309214aab4cb52ab729ae682686135852c5034ac3a83cadc4667b",
 "experiments/uni/aldol-dibenzalacetone.js": "cff45dfc9ffe3d2b60a16fc504ddc7dae8cc0414a9659481f2d8a6e3b6822fd4",
 "experiments/uni/caffeine-extraction.js": "7c44f55e6b09f654523295b5b495051a997932ba37177479945292a8c1dee273",
 "experiments/uni/column-chromatography-pigments.js": "183a948b167e90b9fdcb42ff08924be6fb1e64c0289d1d7904c3c4208a03e7ea",
 "experiments/uni/conductometric-titration.js": "8dcf9497287ea2d26fd13603f871e6912cbc1dd0d3e81aaa7c12f2bb781ef9fa",
 "experiments/uni/edta-water-hardness.js": "543e44f4df21ebbc8bc015f22a6b0178ae2581730e88707a7847dd49b3de64a8",
 "experiments/uni/fischer-esterification.js": "72f402cdc44babf556681a10a913c8fe693a6cb797dedaf27dd570480608d517",
 "experiments/uni/freezing-point-depression.js": "68c978379cb64cd88a0ec8edcfc1448f35aa4d408c12c9532421892213645475",
 "experiments/uni/gravimetric-sulfate.js": "88b884c77d724a9b8b031eef4c4d4e066858299dd184a1ac4b04617761056bbf",
 "experiments/uni/iodination-of-propanone.js": "92eaeef2609573767f923a909f91a0cbfaaa91d324bc99ac0defa84c7ad67f3c",
 "experiments/uni/kinetics-crystal-violet.js": "c0121dc676932b4ad7ceb822fef03101c08218d8fc8d526c50dc30336dbf1076",
 "experiments/uni/mohr-chloride-titration.js": "4e62323c30c8385f3343ffc1ddd201b44eb6cb24c29d30f37aba177d568a6b25",
 "experiments/uni/nernst-equation.js": "052f9b4f76886d70fdad1a59381d63e8132def7d1fd5fcba956b50ef74d8e1d6",
 "experiments/uni/nitration-of-methyl-benzoate.js": "041fb04cf59db5033ed4a20eb641da881f48592369f03be21723b164b935b5c6",
 "experiments/uni/partition-coefficient.js": "6dceb79722da53eb7a70944a189fe28ccbf17d76df26b236244cc10c7da6315a",
 "experiments/uni/potentiometric-titration.js": "628605f1245079a1102db65724749db00572bdb567eebb3d33cdc4ff8663b27d",
 "experiments/uni/qualitative-analysis-group-1.js": "f180df77825527594d8a93ef64ff45669c95383951cd8b2d8da308c59768d17f",
 "experiments/uni/sn1-tert-butyl-chloride.js": "9bd9084b957668af31a986f5b9598416c05fe916ca688a4501f55136ef567090",
 "experiments/uni/spectrophotometric-iron.js": "b29617d214d24061c55cda78c8a7e8fa2b89613714188f2bec047c70a8abb065",
 "experiments/uni/synthesis-of-alum.js": "4e060b26060803611726d1e1f9182153a669524e7c514a6e65354cb67117e294",
 "experiments/uni/synthesis-tetraamminecopper.js": "d6be896049721ef9ddf9a1e3268a216c02710e0c6f4eb6ed544f279737518c55",
 "experiments/uni/tlc-analgesics.js": "28bc1926188f3a46080a0a138b43fa1985a709ed7cedd78860847e1af57a4cb2",
 "experiments/uni/vitamin-c-titration.js": "7252b5a2cb7b31bbbbf3d1b227ec1c7c00a0a30f11816778ceabde85edaa0be5",
 "icons/apple-touch-icon.png": "79258b7b886a471e182672ff929c222a0f3a0bddf26b0e1baef437c009202eea",
 "icons/icon-192.png": "139ef0a20f38f7f3d69d49a39a138bcca5e5af183fe3db7ea9fa35093b30301e",
 "icons/icon-512.png": "99fa4cf4226089bff652da3e1e0b9a62e9bd4271232c33aa869cce41f66f9ee4",
 "icons/icon.svg": "73fa52dc0c34f922f7c14b6af8e0259b66a3a26721bee28bbec254f65f535397",
 "icons/maskable-512.png": "5e12d85898c6398550ad6134da9374010122a602bef4c6cca94e59b0c550efd1",
 "icons/qr.svg": "4904592596d45475db1dc6e12e66237f36d6c6ef3b97f69903a57c60c4910450",
 "index.html": "9303c64ed37e9c65c0a1aa6af0c2cf1b7af9a650572c10341c6cf3d3f830f416",
 "manifest.webmanifest": "803ab0af8987d7ea6f3761088993eacc87a9ccd5ac0de66f74369b6968f36ba4",
 "src/define.js": "a1fb56788c291d536ea5b2e3baf262e7fb5c5dba2f5752d0c58449dcab2969f9",
 "src/engine/actors.js": "fb6b34a59969fa389bb0fb3b8e3807d5889fe765f0745debc80e7e7bd2f9d18e",
 "src/engine/audio.js": "1c7caf2cd312eed96038fdf16d25b2d1a3afdd1701993a70403bea8f51768d11",
 "src/engine/chem.js": "b813372917167e59d2c7431019a74bba89a59e9322e524d27614a80ffbf69a7b",
 "src/engine/color.js": "7903ceac06a5a986c2e6b2a79d27ccfcc7f6e9147bb9cae7e62041e28b825f17",
 "src/engine/draw-util.js": "e911a3192108f556a5c8d7bf287d1447699e95881320af9277179b5b64f28473",
 "src/engine/handling.js": "1bba49874184de5e71ebb4a7513c3c5cfe179d1bab9de9587b369541efe9a210",
 "src/engine/handson.js": "322f565e189d08f6237bd630187872123239026dd77ef7e2d79e64eb19386229",
 "src/engine/held.js": "82a651b4c7d440e68a98580c0cc2a5eb9699049f421af4a2be6f4558751362c8",
 "src/engine/kinds.js": "0a3fb7e598811d2ce2f38a5ba218bf6660430803c5748db35a05ecb66ec40b92",
 "src/engine/live.js": "6dc781b2f7e40b43812ba13e5dd529daf7d798264862f0d7fab4a6d372df4726",
 "src/engine/micro.js": "e905853f331fa5bf2b91e712b51929f986a2b8deb8dc8ea96ef9595738ec7f4d",
 "src/engine/runner.js": "364ac6749647b3bf4d4303cc983fb705ce68a9b2a4801c33b1adae6559cafb01",
 "src/engine/scene.js": "e54cc790659048cb939dd9c9573970151dfd87d6d8a6225645bda59b9dbbd79f",
 "src/engine/sheet.js": "a84cec5bced6b7be2d800373e445e05a7c806ebc5d71edcab736f023c1c5141b",
 "src/engine/skill.js": "6a9a7ff3990969042a08b59d329dd40a8b120f9ae0314ea748943b408bdafaa1",
 "src/engine/skills.js": "8d3f03f84adaf433159717624e61ab9b746eba44a8e14c7fea46381578f73782",
 "src/engine/vessels.js": "1163896a04388d8230fb66ffbbb8e053826ba6674f3ab8c1c1da289ef835e815",
 "src/lang.js": "55430ddc776c43ff8b598f2c2e6d990a133919a40d3e69fa488b0a088f78e9f0",
 "src/main.js": "c828fb240d5b734a3362f050d8f66d176347dc088e012ce2a49bb49ad6f8b73e",
 "src/registry.js": "8fd35fd2ce4db66f3c4e3f208ed9217da5c0a0393b22e5be864a5526ca52ad0f",
 "src/ui/art.js": "67d5af0806bbba31b04fdd61f88632f47531c1507bbfa1bba00c1786dac0970d",
 "src/ui/dom.js": "d10f70caecd9d1dd2e2a6ed13d96dd299fe6eac2a0a1b116e62941696a1f8db5",
 "src/ui/graph.js": "eac89c713fbf79676a63f6670a9a8533660f21b828f5efa2fc0da2b55dec91a7",
 "src/ui/home.js": "e7970299b795356260e57764905220c6101823aef86bc47684304eec14b74464",
 "src/ui/icons.js": "74bab2712e50605f6d2286fd464ec5c04a56409a3d7646cb64ccf2b42bc4926a",
 "src/ui/install-view.js": "6575af66ca2a490a5f5b417c9893a10f04c5a928399f5645d3f4460c5cf57126",
 "src/ui/install.js": "630c7b76664ed5468ac70fb53bca01ac8d9f54384298c6f8e8e025ed5ab95f83",
 "src/ui/lab.js": "89a768501c31275c6bc9ff6caa91c581d5882dd27c685a7466114a1d5ef2c7c5",
 "src/ui/store.js": "5dda03a451dcba39817e476449601a365f8f78fc69cabdbba46f0cce77bcd50a"
};

const HERE = `chemlab-${VERSION || 'none'}`;
const FONTS = 'chemlab-fonts';
const FONT_HOSTS = /(^|\.)fonts\.(googleapis|gstatic)\.com$/;
const SCOPE = self.registration.scope;

const full = (path) => new URL(path, SCOPE).href;
const versions = async () => (await caches.keys()).filter((k) => k.startsWith('chemlab-') && k !== FONTS);
const digest = async (res) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', await res.arrayBuffer()))].map((b) => b.toString(16).padStart(2, '0')).join('');

self.addEventListener('install', (e) => {
  if (!VERSION) return void self.skipWaiting();
  e.waitUntil((async () => {
    const cache = await caches.open(HERE);
    const kept = [cache, ...await Promise.all((await versions()).filter((k) => k !== HERE).map((k) => caches.open(k)))];
    await Promise.all(Object.entries(FILES).map(async ([path, sum]) => {
      const url = full(path);
      // what has not changed since the last version, or had arrived before the connection broke, is here already
      for (const c of kept) {
        const hit = await c.match(url);
        if (hit && (await digest(hit.clone())) === sum) return c === cache ? undefined : cache.put(url, hit);
      }
      const r = await fetch(url, { cache: 'no-cache' });
      if (!r.ok || (await digest(r.clone())) !== sum) throw new Error(`${path} is not the file this version was made with`);
      return cache.put(url, r);
    }));
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await versions()) if (k !== HERE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('message', (e) => {
  const m = e.data || {};
  // the page has loaded everything it needs, so a version that is ready may take over from the one it runs
  if (m.type === 'use') self.skipWaiting();
  // the fonts come from elsewhere, and only the page knows which of their files it used
  if (m.type === 'fonts') {
    e.waitUntil((async () => {
      const cache = await caches.open(FONTS);
      await Promise.all(m.urls.filter((u) => FONT_HOSTS.test(new URL(u).hostname)).map(async (u) => {
        try {
          if (await cache.match(u)) return;
          const r = await fetch(u, { mode: 'cors' });
          if (r.ok) await cache.put(u, r);
        } catch { /* not reachable now: asked for again on the next visit */ }
      }));
    })());
  }
});

const from = async (name, url, req) => (await (await caches.open(name)).match(url)) || fetch(req);

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (FONT_HOSTS.test(url.hostname)) return void e.respondWith(from(FONTS, url.href, req));
  if (!VERSION || !url.href.startsWith(SCOPE)) return;
  // whatever follows the ? is for the page, not for the file
  const path = url.pathname.slice(new URL(SCOPE).pathname.length) || 'index.html';
  if (Object.hasOwn(FILES, path)) e.respondWith(from(HERE, full(path), req));
});
