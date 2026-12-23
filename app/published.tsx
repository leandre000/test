import {configured,db} from '../lib/server'
export async function Published({category}:{category:string}){
if(!configured())return null
const {data,error}=await db().from('publications').select('id,title,body').eq('category',category).eq('published',true).order('created_at',{ascending:false})
if(error)return <p>Content temporarily unavailable.</p>
return data.length?data.map(p=><article key={p.id} className="panel"><h2>{p.title}</h2><p>{p.body}</p></article>):<p>No entries published yet.</p>
}
