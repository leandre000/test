import {notFound} from 'next/navigation'
import {pages,forms,known,funds} from '../../lib/content'
import Course from '../course'
import Demo from '../demo'
import Intake from '../intake'
import {ready} from '../../lib/server'
import {Published} from '../published'
type Props={params:Promise<{slug:string[]}>,searchParams:Promise<{fund?:string}>}
function info(path:string){if(known(forms,path))return forms[path].slice(0,2) as string[];if(known(pages,path))return pages[path];return notFound()}
export async function generateMetadata({params}:Props){const [title,description]=info((await params).slug.join('/'));return {title,description}}
export default async function Page({params,searchParams}:Props){const path=(await params).slug.join('/'),[title,desc,...links]=info(path)
return <div className="wrap article"><a href="/">← RCIL</a><h1>{title}</h1><p>{desc}</p>
{known(forms,path)&&<Intake path={path} open={ready()} fund={(await searchParams).fund}/>}
{path==='learn/think-before-you-prompt'&&<Course/>}
{path==='ai-companion'&&<Demo/>}
{['news','cohorts','research/data'].includes(path)&&<Published category={path}/>}
{path==='support'&&<div className="cards">{funds.map((f,i)=><a key={f} className="tile" href={'/support/pledge?fund='+i}>{f} ↗</a>)}</div>}
<div className="cards">{links.map(p=><a key={p} className="tile" href={'/'+p}>{info(p)[0]} ↗</a>)}</div></div>}
