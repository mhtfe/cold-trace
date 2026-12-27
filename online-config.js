'use strict';
// Public addresses only. The game hosted on the forwarded port uses its own
// origin. The Pages default applies only to the project below, never to forks.
const SQUAD_PAGES = {
 origin:'https://mhtfe.github.io',
 path:'/cold-trace/',
 server:'https://supreme-space-orbit-6j4q7j9w9jg24gpq-4173.app.github.dev'
};
const SQUAD_SERVER = '';
if(typeof module!=='undefined'&&module.exports)module.exports=SQUAD_PAGES;
