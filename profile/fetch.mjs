import fs from 'node:fs';
const {username}=JSON.parse(fs.readFileSync('profile/config.json','utf8'));
const token=process.env.GITHUB_TOKEN;
if(!token){console.log('No token; retaining existing data');process.exit(0)}
async function gql(query,variables){const res=await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({query,variables})});const j=await res.json();if(!res.ok||j.errors)throw Error('GitHub query failed: '+res.status+' '+JSON.stringify(j.errors||[]));return j.data}
const user=(await gql('query($login:String!){user(login:$login){repositories(privacy:PUBLIC,ownerAffiliations:OWNER){totalCount} contributionsCollection{totalCommitContributions totalPullRequestContributions totalIssueContributions contributionCalendar{totalContributions weeks{contributionDays{date weekday contributionCount}}}}}}',{login:username})).user;
let cursor=null,stars=0,languages={};
do{const p=(await gql('query($login:String!,$cursor:String){user(login:$login){repositories(first:50,after:$cursor,privacy:PUBLIC,ownerAffiliations:OWNER,isFork:false){pageInfo{hasNextPage endCursor} nodes{stargazerCount languages(first:100){edges{size node{name}}}}}}}',{login:username,cursor})).user.repositories;for(const n of p.nodes){stars+=n.stargazerCount;for(const e of n.languages.edges)languages[e.node.name]=(languages[e.node.name]||0)+e.size}cursor=p.pageInfo.hasNextPage?p.pageInfo.endCursor:null}while(cursor);
fs.writeFileSync('profile/data.json',JSON.stringify({user,stars,languages},null,2));
