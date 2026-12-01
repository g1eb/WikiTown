// Seed articles for each tile's live reading list. Wikipedia is asked for
// articles similar to these ("more like this"). A tile without an entry is
// seeded with its main article alone, which works well for most places.
//
// Add or adjust a row here when a tile's live list drifts off topic, for
// example towards a long run of individual buildings instead of the subject.
export const RELATED_SEEDS = {
  market: ['Marketplace', 'Bazaar', 'Street food', 'Bargaining'],
  cafe: ['Coffeehouse', 'Coffee', 'Barista'],
  coffeeshop: ['Coffee bean', 'Coffee roasting', 'Coffee production'],
  bakery: ['Bakery', 'Bread', 'Baking', 'Pastry'],
  townhall: ['Town hall', 'Mayor', 'Local government'],
  courthouse: ['Courthouse', 'Courtroom', 'Judge'],
  exchange: ['Stock exchange', 'Stock market'],
  cemetery: ['Cemetery', 'Burial', 'Gravestone', 'Funeral'],
  school: ['School', 'Teacher', 'Classroom'],
  university: ['University', 'Higher education', 'Academic degree'],
  museum: ['Museum', 'Curator', 'Exhibition'],
  theater: ['Theater (structure)', 'Theatre', 'Play (theatre)'],
  gallery: ['Art museum', 'Painting', 'Art exhibition', 'Sculpture'],
  concert: ['Concert', 'Orchestra'],
  hospital: ['Hospital', 'Emergency department', 'Nursing', 'Surgery'],
  gym: ['Gym', 'Physical fitness', 'Strength training'],
  racetrack: ['Race track', 'Motorsport'],
  vet: ['Veterinarian', 'Veterinary medicine', 'Pet'],
  dogpark: ['Dog park', 'Dog', 'Dog training'],
  trails: ['Hiking', 'Trail', 'Backpacking (hiking)'],
  supermarket: ['Supermarket', 'Grocery store'],
  aquarium: ['Public aquarium', 'Marine biology'],
  marina: ['Marina', 'Yacht', 'Sailing'],
  apartments: ['Apartment', 'Housing', 'Urban planning'],
  house: ['House', 'Home', 'Suburb'],
  cottage: ['Cottage', 'Thatching', 'Vernacular architecture'],
  station: ['Train station', 'Railway platform', 'Rail transport', 'Railway signalling'],
  harbor: ['Harbor', 'Port', 'Dock'],
  radio: ['Radio masts and towers', 'Radio broadcasting'],
  farm: ['Farm', 'Crop rotation', 'Livestock', 'Tractor'],
  windmill: ['Windmill', 'Watermill', 'Wind power', 'Millstone'],
  zoo: ['Zoo', 'Zookeeper', 'Captive breeding'],
  vineyard: ['Vineyard', 'Viticulture', 'Winemaking'],
  beach: ['Beach', 'Sand', 'Tide', 'Surfing'],
  volcano: ['Volcano', 'Lava', 'Volcanic eruption'],
};
