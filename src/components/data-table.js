const esc=value=>String(value).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c]));
export function renderDataTable({caption="Category counts",rows=[]}={}){
 return `<table class="data-table" dir="ltr"><caption>${esc(caption)}</caption><thead><tr><th scope="col">Category</th><th scope="col">Count</th></tr></thead><tbody>${rows.map(([label,count])=>`<tr><th scope="row">${esc(label)}</th><td>${esc(count)}</td></tr>`).join("")}</tbody></table>`;
}
export function renderBarChart({caption="Bar graph",labels=[],values=[],scale=1}={}){
 const max=Math.max(1,...values);
 return `<div class="data-chart" role="img" aria-label="${esc(caption)}. Scale ${scale}. ${labels.map((label,i)=>`${label}: ${values[i]}`).join(", ")}"><span class="chart-caption">${esc(caption)}</span><div class="chart-bars">${labels.map((label,i)=>`<div class="chart-bar-item"><span class="chart-value">${values[i]}</span><i style="--bar-height:${Math.max(4,values[i]/max*100)}%"></i><span class="chart-label">${esc(label)}</span></div>`).join("")}</div><small>Each count step = ${scale}</small></div>`;
}
