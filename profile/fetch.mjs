import fs from 'node:fs'
const token=process.env.GITHUB_TOKEN
if(!token){console.log('No GITHUB_TOKEN. Keeping local data.');process.exit(0)}
const {user}=JSON.parse(fs.readFileSync('profile/config.json'))
const query=`query($user:String!,$after:String){
 user(login:$user){
 followers{totalCount}
 contributionsCollection{
 totalCommitContributions totalPullRequestContributions totalIssueContributions
 contributionCalendar{weeks{contributionDays{date contributionCount}}}}
 repositories(first:100,after:$after,ownerAffiliations:[OWNER],privacy:PUBLIC,isFork:false){
 pageInfo{endCursor hasNextPage}
 nodes{name stargazerCount languages(first:100,orderBy:{field:SIZE,direction:DESC}){totalSize edges{size node{name}}}}
 }}}`
let after=null,data
do{
 const res=await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({query,variables:{user,after}})})
 if(!res.ok)throw Error('GitHub HTTP '+res.status)
 const json=await res.json()
 if(json.errors)throw Error(JSON.stringify(json.errors))
 const u=json.data.user,c=u.contributionsCollection,r=u.repositories
 data??={days:c.contributionCalendar.weeks.flatMap(w=>w.contributionDays.map(d=>[d.date,d.contributionCount])),stats:[c.totalCommitContributions,c.totalPullRequestContributions,c.totalIssueContributions,0,0],followers:u.followers.totalCount,langs:{}}
 for(const repo of r.nodes){
  data.stats[3]+=repo.stargazerCount;data.stats[4]++
  if(repo.name.toLowerCase()===user.toLowerCase())continue
  let rest=repo.languages.totalSize
  for(const {size,node} of repo.languages.edges){data.langs[node.name]=(data.langs[node.name]||0)+size;rest-=size}
  if(rest>0)data.langs.Other=(data.langs.Other||0)+rest
 }
 after=r.pageInfo.hasNextPage?r.pageInfo.endCursor:null
}while(after)
if(!data.days.length)throw Error('Empty calendar')
fs.mkdirSync('profile/data',{recursive:true})
fs.writeFileSync('profile/data/github.json',JSON.stringify(data))
