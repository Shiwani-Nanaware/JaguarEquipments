import { seed } from './data.js'

// Use Jaguar's official corporate-office pin until the address is changed in the CMS.
const officeEmbed =
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3780.4409464179435!2d73.83250050000001!3d18.644198799999998!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bc2b9007b1c8d89%3A0xbc5b474918d84dcc!2sJAGUAR%20EQUIPMENTS%20PRIVATE%20LIMITED!5e0!3m2!1sen!2sin!4v1756805635524!5m2!1sen!2sin'
export function officeMap(address) {
  const original = address.trim() === seed.settings.address.trim()
  const place = encodeURIComponent(address.trim())
  return {
    visit: original ? 'Visit us in Pune' : 'Visit our office',
    embed: original ? officeEmbed : 'https://www.google.com/maps?q=' + place + '&output=embed',
    map: original
      ? 'https://maps.google.com/?cid=13572520281286135244'
      : 'https://www.google.com/maps/search/?api=1&query=' + place,
    directions:
      'https://www.google.com/maps/dir/?api=1&destination=' +
      (original ? 'Jaguar%20Equipments%20Private%20Limited%2C%20MIDC%20Bhosari%2C%20Pune%20411026' : place),
  }
}
