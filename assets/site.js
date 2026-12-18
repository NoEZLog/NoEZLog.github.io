window.SITE_INDEX=[{"title": "计算机组成原理", "summary": "考试信息差整理中，稍后更新。", "date": "", "category": "科目", "url": "/subjects/computer-organization/", "text": "计算机组成原理 考试信息差整理中，稍后更新。 考试信息差"}, {"title": "数据结构", "summary": "考试信息差整理中，稍后更新。", "date": "", "category": "科目", "url": "/subjects/data-structures/", "text": "数据结构 考试信息差整理中，稍后更新。 考试信息差"}, {"title": "离散数学II", "summary": "考试信息差整理中，稍后更新。", "date": "", "category": "科目", "url": "/subjects/discrete-math-2/", "text": "离散数学II 考试信息差整理中，稍后更新。 考试信息差"}, {"title": "高等数学III", "summary": "考试信息差整理中，稍后更新。", "date": "", "category": "科目", "url": "/subjects/calculus-3/", "text": "高等数学III 考试信息差整理中，稍后更新。 考试信息差"}, {"title": "马克思主义基本原理", "summary": "大题背诵部分已上线，含优先级说明与 Word 下载。", "date": "", "category": "科目", "url": "/subjects/marxism/", "text": "马克思主义基本原理 大题背诵 唯物论 辩证法 认识论 唯物史观 政治经济学 江山就是人民 考试信息差"}];

(function(){
  var idx=window.SITE_INDEX||[];
  function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
  var sq=document.getElementById('search-q'), sr=document.getElementById('search-results');
  if(sq&&sr){
    function run(q){
      q=(q||'').trim();
      if(!q){ sr.innerHTML='<p class="note">输入科目名称，实时搜索。</p>'; return; }
      var res=idx.filter(function(a){return (a.title+' '+a.summary+' '+a.text).toLowerCase().indexOf(q.toLowerCase())>=0;});
      sr.innerHTML=res.length?res.map(function(a){
        return '<div class="card"><h2><a href="'+a.url+'">'+esc(a.title)+'</a></h2><p>'+esc(a.summary)+'</p></div>';
      }).join(''):'<p>没有找到包含“'+esc(q)+'”的科目。</p>';
    }
    var start=new URLSearchParams(location.search).get('q')||'';
    if(start){ sq.value=start; run(start); }
    sq.addEventListener('input',function(){ run(sq.value); });
  }
})();
