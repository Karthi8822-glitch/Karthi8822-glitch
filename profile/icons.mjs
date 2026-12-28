import fs from 'node:fs';
import * as si from 'simple-icons';
const names=['Python','C','Supabase','Git','Github','Databricks','Vercel','Pandas','Apachespark','Apacheairflow','Snowflake','Postgresql','Mysql','Amazonwebservices','Microsoftazure'];
const out={};for(const n of names){const a=si['si'+n];if(a)out[a.slug]={path:a.path,hex:a.hex};else console.warn('Missing logo: '+n)}
fs.writeFileSync('profile/icons.json',JSON.stringify(out));
