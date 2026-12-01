// Town layout: add a row to TILES (and optionally ART / ARTICLES) to grow the town.

// Hex radius in map units; tile centres are laid out from this.
export const SIZE = 62;

export const DISTRICTS = {
  commerce: { name: 'Market Quarter', ground: '#f7c24b', edge: '#d99a1f' },
  civic: { name: 'Finance & Government', ground: '#f08a6b', edge: '#cf5e40' },
  arts: { name: 'Faith & Arts', ground: '#c29be6', edge: '#9468c4' },
  health: { name: 'Health & Sport', ground: '#f7a1b8', edge: '#db6c8c' },
  industry: { name: 'Industry & Transport', ground: '#94a6d6', edge: '#6779b5' },
  nature: { name: 'Countryside & Nature', ground: '#8fcc6b', edge: '#5fa245' },
};

// id, label, district, q, r (axial hex coords), Wikipedia category, main article, one-liner. `art` defaults to id.
const T = (id, label, district, q, r, category, wiki, blurb, art) => ({ id, label, district, q, r, category, wiki, blurb, art: art || id });
export const TILES = [
  T('market', 'Market', 'commerce', 0, 0, 'Retail markets', 'Marketplace', 'Stalls, haggling and the oldest kind of shopping there is.'),
  T('restaurant', 'Restaurant', 'commerce', 1, -1, 'Restaurants', 'Restaurant', 'A table for two and several thousand years of cooking.'),
  T('cafe', 'Café', 'commerce', 0, -1, 'Coffee culture', 'Coffeehouse', 'Where ideas, gossip and revolutions get brewed.'),
  T('bakery', 'Bakery', 'commerce', -1, 0, 'Bakeries', 'Bakery', 'Flour, water, heat and a very early alarm clock.'),
  T('hotel', 'Hotel', 'commerce', 2, 0, 'Hotels', 'Hotel', 'A bed for travellers, from roadside inns to grand lobbies.'),
  T('coffeeshop', 'Coffee Shop', 'commerce', 1, 0, 'Coffee brands', 'Coffee', 'Beans, brands and a paper cup with your name spelled wrong.'),
  T('townhall', 'Town Hall', 'civic', 0, -2, 'Seats of local government', 'Town hall', 'Where the town argues, votes and files the paperwork.'),
  T('bank', 'Bank', 'civic', 1, -2, 'Banks', 'Bank', 'Where the town keeps its money, and its promises.'),
  T('courthouse', 'Courthouse', 'civic', 2, -2, 'Courthouses', 'Courthouse', 'Disputes go in; verdicts come out.'),
  T('exchange', 'Stock Exchange', 'civic', 1, -3, 'Stock exchanges', 'Stock exchange', 'Shares, bells and lines that go up and down.'),
  T('police', 'Police Station', 'civic', 2, -3, 'Law enforcement', 'Police station', 'Badges, beats and the long history of keeping order.'),
  T('post', 'Post Office', 'civic', 2, -1, 'Postal systems', 'Post office', 'Letters, stamps and the network before the network.'),
  T('fire', 'Fire Station', 'civic', 3, -3, 'Firefighting', 'Fire station', 'Poles, hoses and people who run towards the smoke.'),
  T('church', 'Church', 'arts', -1, -1, 'Church architecture', 'Church (building)', 'Bells, stained glass and centuries of builders looking up.'),
  T('cemetery', 'Cemetery', 'arts', -2, -1, 'Cemeteries', 'Cemetery', 'A quiet garden of names, dates and stories.'),
  T('library', 'Library', 'arts', -1, -2, 'Libraries', 'Library', 'Every shelf is a rabbit hole. Shh.'),
  T('school', 'School', 'arts', 0, -3, 'Schools', 'School', 'Chalk, bells and the business of learning things.'),
  T('museum', 'Museum', 'arts', -2, 0, 'Museums', 'Museum', 'The town\u2019s attic, carefully labelled.'),
  T('theater', 'Theater', 'arts', -2, 1, 'Theatre', 'Theater (structure)', 'Curtain up on drama, comedy and everything between.'),
  T('gallery', 'Art Gallery', 'arts', -3, 0, 'Art museums and galleries', 'Art museum', 'White walls, bold frames and long looks.'),
  T('concert', 'Concert Hall', 'arts', -3, 1, 'Concert halls', 'Concert', 'A room shaped entirely around sound.'),
  T('hospital', 'Hospital', 'health', -1, 1, 'Hospitals', 'Hospital', 'Where the town gets patched up, around the clock.'),
  T('pharmacy', 'Pharmacy', 'health', -2, 2, 'Pharmacy', 'Pharmacy', 'Remedies, from willow bark to modern medicine.'),
  T('gym', 'Gym', 'health', 0, 1, 'Physical exercise', 'Gym', 'Sweat, iron and the science of getting stronger.'),
  T('stadium', 'Stadium', 'health', 0, 2, 'Stadiums', 'Stadium', 'Floodlights, chants and ninety minutes of hope.'),
  T('pool', 'Swimming Pool', 'health', -1, 2, 'Swimming pools', 'Swimming pool', 'Lanes, lengths and the smell of chlorine.'),
  T('park', 'Park', 'health', -1, 3, 'Parks', 'Park', 'Benches, fountains and a patch of green to breathe in.'),
  T('station', 'Train Station', 'industry', 1, 1, 'Railway stations', 'Train station', 'Platforms, timetables and the romance of departures.'),
  T('factory', 'Factory', 'industry', 3, 0, 'Manufacturing plants', 'Factory', 'Assembly lines and the machines that made the modern world.'),
  T('power', 'Power Plant', 'industry', 3, -1, 'Power stations', 'Power station', 'Where the town\u2019s electricity begins.'),
  T('airport', 'Airport', 'industry', 4, 0, 'Airports', 'Airport', 'Runways, control towers and the miracle of flight.'),
  T('warehouse', 'Warehouse', 'industry', 2, 1, 'Warehouses', 'Warehouse', 'Crates, pallets and the hidden side of every shop.'),
  T('harbor', 'Harbor', 'industry', 1, 2, 'Ports and harbours', 'Harbor', 'Boats come and go; the sea brings the world to town.'),
  T('lighthouse', 'Lighthouse', 'industry', 0, 3, 'Lighthouses', 'Lighthouse', 'One patient light against a lot of dark water.'),
  T('radio', 'Radio Tower', 'industry', 3, -2, 'Broadcasting', 'Radio masts and towers', 'Invisible waves carrying voices over the hills.'),
  T('farm', 'Farm', 'nature', -3, 2, 'Farms', 'Farm', 'Barns, fields and where breakfast actually comes from.'),
  T('windmill', 'Windmill', 'nature', -4, 2, 'Windmills', 'Windmill', 'Turning wind into flour, one slow rotation at a time.'),
  T('vineyard', 'Vineyard', 'nature', -3, 3, 'Vineyards', 'Vineyard', 'Rows of vines and the patient craft of wine.'),
  T('campsite', 'Campsite', 'nature', -2, 3, 'Camping', 'Campsite', 'A tent, a fire and a very large ceiling of stars.'),
  T('forest', 'Forest', 'nature', -3, -1, 'Forests', 'Forest', 'Tall trees, soft moss and a hidden network underfoot.'),
  T('lake', 'Lake', 'nature', -2, -2, 'Lakes', 'Lake', 'Still water with a busy life beneath the surface.'),
  T('mountain', 'Mountain', 'nature', -1, -3, 'Mountains', 'Mountain', 'Rock, snow and the urge to see what\u2019s on top.'),
  T('observatory', 'Observatory', 'nature', 0, -4, 'Astronomical observatories', 'Observatory', 'The town\u2019s window onto everything else.'),
  T('beach', 'Beach', 'nature', -1, 4, 'Beaches', 'Beach', 'Sand, tides and the slow work of waves.'),
  T('volcano', 'Volcano', 'nature', 1, -4, 'Volcanoes', 'Volcano', 'The town\u2019s grumpiest neighbour.'),
  T('wetland', 'Wetland', 'nature', -4, 1, 'Wetlands', 'Wetland', 'Reeds, herons and ground that can\u2019t make up its mind.'),
];
