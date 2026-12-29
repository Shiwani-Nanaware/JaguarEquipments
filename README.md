# Jaguar Equipments

Private ESTPL presentation prototype for Jaguar Equipments Private Limited. It runs entirely in the browser. Use Node.js 22 or later, run `npm install` and then `npm run dev`. Open the local URL shown by Vite. Run `npm test` to validate the catalogue and `npm run build` for a static build in dist. Configure your host to serve index.html for client-side routes.

## Homepage and clients

Studio uses the locally bundled Inter family in the visitor site and admin panel. Select a swatch and move your pointer over the paint to swirl it. Use the pause button beside the swatches to stop the paint. The client strip below the three process links has a separate pause button and a View all option. Both animations start paused when reduced motion is enabled on the device.

Use `/admin/clients` to add a logo, edit a name, change display order or switch a client between Draft, Preview and Published. Only published records appear on the homepage. Client names and logos are based on the company’s Our Clients section. The list omits one repeated Doosan logo. Confirm usage rights and current relationships before public release.

## Footer and location

Every visitor page includes the Bhosari corporate office pin from Jaguar’s own embedded Google Map. The map and directions require internet access. Editing the address in Website Settings switches the map to an address search. The newsletter preview checks the email format and keeps signups in CMS Enquiries on this device. It does not send emails or subscribe anyone to a mailing service.

## Demonstration

Open the product catalogue and compare two pneumatic sprayers. Choose a model and review a quote using the sample details. Open CMS Admin in the footer or visit `/admin`. The request appears in Enquiries. Editing records changes this browser only. Draft and Preview records are visible within the CMS. Published records are also visible in the visitor view. The product finder and assistant use simple rules. Analytics are illustrative. Only sample customer information should be used.

Website Settings includes the Download Source ZIP button for the Studio project, including assets. The export excludes changes stored in local storage, site identity, credentials and the hosting configuration. Set up persistent storage, permissions and authenticated publishing before public use. Disable source export for production. This prototype has no runtime login and sends no email, WhatsApp messages or forms. Larger PDFs or a large number of uploaded images can exceed browser storage.

## Content and deployment

Product imagery and specifications come from jaguarequipments.com. The download includes eight compressed manufacturer PDF brochures and a silent application video. See image-sources.txt for origins. Three AI-generated scenes illustrate applications and assembly. Replace them with approved client photographs and supply model-specific footage. Check imagery rights, current certificates, ratings, contact details and legal copy with the client before any public release. Confirm coating compatibility with engineering.

React Helmet Async handles metadata. The private build uses noindex and disallows crawlers. The sitemap preview shows the proposed public domain. For production, pre-render or server-render the public routes, select the final canonical domain, review structured data and publish a sitemap and appropriate robots rules. Readiness checks do not measure actual search or answer-engine performance.
