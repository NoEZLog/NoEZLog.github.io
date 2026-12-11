window.SITE_INDEX=[{"title": "从零实现一个 LRU 缓存：链表与哈希表的配合", "summary": "用双向链表维护访问顺序，用哈希表定位节点，把 get 和 put 都压到 O(1)。", "date": "2026-11-28", "category": "算法", "url": "/blog/lru-cache-with-list-and-map/", "text": "从零实现一个 LRU 缓存：链表与哈希表的配合 用双向链表维护访问顺序，用哈希表定位节点，把 get 和 put 都压到 O(1)。 LRU（Least Recently Used）缓存的核心问题不是存数据，而是决定先淘汰谁。每次读取或写入都算一次使用，最久没有被使用的键应当最先被移除。思路很直接，难的是把「找到键」和「调整顺序」同时做到常数时间。 为什么是链表加哈希表 哈希表负责定位：给定 key，能在 O(1) 时间拿到节点。双向链表负责顺序：最近使用的节点放到头部，最久未使用的节点留在尾部，淘汰时直接删除尾节点。单链表做不到 O(1) 删除，因为拿不到前驱节点。 哈希表：key 映射到链表节点的引用，解决查找。 双向链表：维护从新到旧的顺序，解决淘汰与移动。 哨兵节点：省去头尾的空指针判断，让插入和删除只写一套逻辑。 节点与缓存骨架 class Node {\n  key: number;\n  value: number;\n  prev: Node | null = null;\n  next: Node | null = null;\n\n  constructor(key: number, value: number) {\n    this.key = key;\n    this.value = value;\n  }\n}\n\nclass LRUCache {\n  private map = new Map<number, Node>();\n  private head = new Node(0, 0);\n  private tail = new Node(0, 0);\n\n  constructor(private capacity: number) {\n    this.head.next = this.tail;\n    this.tail.prev = this.head;\n  }\n\n  private remove(node: Node) {\n    node.prev!.next = node.next;\n    node.next!.prev = node.prev;\n  }\n\n  private insertAtHead(node: Node) {\n    node.next = this.head.next;\n    node.prev = this.head;\n    this.head.next!.prev = node;\n    this.head.next = node;\n  }\n} get 与 put 的边界 get 命中后要把节点移动到头部；未命中返回 -1。put 时如果键已存在，更新值并移到头部；如果不存在，先插入头部，再判断容量是否超限，超限就删除尾节点并从哈希表中移除对应键。 get(key: number): number {\n  const node = this.map.get(key);\n  if (!node) return -1;\n  this.remove(node);\n  this.insertAtHead(node);\n  return node.value;\n}\n\nput(key: number, value: number): void {\n  const existing = this.map.get(key);\n  if (existing) {\n    existing.value = value;\n    this.remove(existing);\n    this.insertAtHead(existing);\n    return;\n  }\n\n  const node = new Node(key, value);\n  this.map.set(key, node);\n  this.insertAtHead(node);\n\n  if (this.map.size > this.capacity) {\n    const oldest = this.tail.prev!;\n    this.remove(oldest);\n    this.map.delete(oldest.key);\n  }\n} 复杂度与容易写错的细节 get 和 put 都是 O(1)：哈希查找与链表操作各自常数时间。 删除尾节点时要同步删除哈希表条目，否则内存不会释放。 更新已有键时不要新建节点，否则哈希表会指向旧节点。 容量为 1 时，头尾哨兵之间只允许存在一个节点，插入顺序必须严格。 写完之后我用一组随机操作和暴力实现做了对拍：每次操作后比较返回值与当前缓存内容，跑了十万组。链表题真正容易出错的不是思路，而是指针断开的先后顺序。 把淘汰规则写进数据结构的形状里，边界条件就会少很多。"}, {"title": "React 状态管理的取舍：从 useState 到外部 store", "summary": "不是所有状态都需要全局管理。先判断状态的生命周期和读取范围，再决定放在组件、上下文还是 store 里。", "date": "2026-11-12", "category": "前端", "url": "/blog/react-state-boundaries/", "text": "React 状态管理的取舍：从 useState 到外部 store 不是所有状态都需要全局管理。先判断状态的生命周期和读取范围，再决定放在组件、上下文还是 store 里。 写页面时最容易出现的动作是「先加一个全局状态」。但状态放在哪里，取决于它被谁读、活多久、变化频率多高。把这三个问题想清楚，大部分复杂度会自然消失。 先分清三类状态 局部状态：只影响当前组件，例如输入框内容、展开收起、临时筛选条件。 共享状态：同一棵子树里多个组件需要读，例如主题、当前用户、购物车。 服务端状态：来自接口、需要缓存与重新验证，例如文章列表、订单详情。 局部状态优先留在组件内。共享状态优先用组合和 props 传递，只有在层级过深或跨路由时才考虑上下文。服务端状态最好不要手写全局 store，交给带缓存能力的查询层更合适。 一个受控输入的最小例子 function SearchBox({ onSearch }: { onSearch: (q: string) => void }) {\n  const [value, setValue] = useState(\"\");\n\n  return (\n    <form\n      onSubmit={(event) => {\n        event.preventDefault();\n        onSearch(value.trim());\n      }}\n    >\n      <label htmlFor=\"q\">搜索文章</label>\n      <input\n        id=\"q\"\n        value={value}\n        onChange={(event) => setValue(event.target.value)}\n        placeholder=\"输入标题或关键词\"\n      />\n      <button type=\"submit\">搜索</button>\n    </form>\n  );\n} 什么时候需要外部 store 当多个互不相邻的页面区域都要读写同一份数据，并且更新需要保持一致性时，外部 store 才有意义。比如跨路由的草稿、播放状态或复杂筛选条件。仅仅为了少传两层 props 就引入 store，通常得不偿失。 状态只在单个页面内使用：留在页面组件。 同一功能区块共享：提到最近的公共父组件。 跨路由且变化频繁：考虑轻量 store，并按字段订阅。 来自接口的数据：使用查询缓存，避免重复请求和手动同步。 状态管理的目标不是集中，而是让每一份状态只有一个可信来源。"}, {"title": "用 Go 写一个最小可用的 RPC 框架", "summary": "从协议帧、编解码到方法注册，拆开 RPC 的黑盒，理解一次远程调用到底经过了什么。", "date": "2026-10-30", "category": "后端", "url": "/blog/minimal-go-rpc/", "text": "用 Go 写一个最小可用的 RPC 框架 从协议帧、编解码到方法注册，拆开 RPC 的黑盒，理解一次远程调用到底经过了什么。 RPC 的目标是让远程调用看起来像本地函数调用。要拆开它，只需要回答四个问题：请求长什么样、怎么编码、服务端怎么找到方法、错误怎么返回。 先定一个简单的帧格式 为了不引入复杂依赖，我用 JSON 作为编解码格式，每条消息前面加四字节长度，解决 TCP 粘包问题。协议本身可以替换，边界清晰的帧格式才是重点。 type Request struct {\n\tService string\n\tMethod  string\n\tArgs    []byte\n}\n\ntype Response struct {\n\tCode int\n\tBody []byte\n}\n\nfunc readFrame(r io.Reader) ([]byte, error) {\n\tvar size uint32\n\tif err := binary.Read(r, binary.BigEndian, &size); err != nil {\n\t\treturn nil, err\n\t}\n\tif size > 8<<20 {\n\t\treturn nil, fmt.Errorf(\"frame too large: %d\", size)\n\t}\n\tbuf := make([]byte, size)\n\t_, err := io.ReadFull(r, buf)\n\treturn buf, err\n} 方法注册与调用分发 服务端维护一张注册表，键由服务名和方法名拼成，值是处理函数。连接建立后循环读取请求，查表、执行、写回响应。业务代码不需要知道网络细节，只关心参数和返回值。 func (s *Server) serve(conn net.Conn) {\n\tdefer conn.Close()\n\n\tfor {\n\t\tpayload, err := readFrame(conn)\n\t\tif err != nil {\n\t\t\treturn\n\t\t}\n\n\t\tvar req Request\n\t\tif err := json.Unmarshal(payload, &req); err != nil {\n\t\t\t_ = writeFrame(conn, Response{Code: 400})\n\t\t\tcontinue\n\t\t}\n\n\t\thandler, ok := s.registry[req.Service+\".\"+req.Method]\n\t\tif !ok {\n\t\t\t_ = writeFrame(conn, Response{Code: 404})\n\t\t\tcontinue\n\t\t}\n\n\t\tbody, err := handler(req.Args)\n\t\tif err != nil {\n\t\t\t_ = writeFrame(conn, Response{Code: 500, Body: []byte(err.Error())})\n\t\t\tcontinue\n\t\t}\n\t\t_ = writeFrame(conn, Response{Code: 200, Body: body})\n\t}\n} 踩过的坑 没有长度前缀时，两次小请求可能被合并成一次读取。 并发处理连接时，注册表只读，不需要额外加锁；如果支持动态注册才需要。 客户端要设置超时和重试上限，否则网络异常会一直挂住。 错误信息不要直接暴露内部堆栈，返回稳定的错误码更利于调用方处理。 框架的价值不是隐藏网络，而是把网络的不确定性收敛到少数几个明确的位置。"}, {"title": "Transformer 注意力机制：一次手写推导", "summary": "从缩放点积注意力到多头机制，用一段可以运行的 PyTorch 代码把公式落回张量形状。", "date": "2026-10-08", "category": "人工智能", "url": "/blog/attention-by-hand/", "text": "Transformer 注意力机制：一次手写推导 从缩放点积注意力到多头机制，用一段可以运行的 PyTorch 代码把公式落回张量形状。 注意力机制常被一句话概括为「让模型关注相关位置」。真正写代码时，容易卡住的是张量形状：query、key、value 分别是什么维度，为什么要除以根号 d，多头之间怎么拼接。 从点积到注意力权重 对输入序列的每个位置，生成 query、key、value 三个向量。query 与所有 key 做点积得到打分，除以 sqrt(d) 防止数值过大，再经过 softmax 变成权重，最后对 value 加权求和。 class Attention(nn.Module):\n    def __init__(self, dim, heads):\n        super().__init__()\n        assert dim % heads == 0\n        self.dim = dim\n        self.heads = heads\n        self.qkv = nn.Linear(dim, dim * 3)\n        self.out = nn.Linear(dim, dim)\n\n    def forward(self, x):\n        b, n, _ = x.shape\n        q, k, v = self.qkv(x).chunk(3, dim=-1)\n\n        q = q.view(b, n, self.heads, -1).transpose(1, 2)\n        k = k.view(b, n, self.heads, -1).transpose(1, 2)\n        v = v.view(b, n, self.heads, -1).transpose(1, 2)\n\n        scores = q @ k.transpose(-2, -1) / math.sqrt(q.size(-1))\n        weights = torch.softmax(scores, dim=-1)\n        context = weights @ v\n\n        context = context.transpose(1, 2).reshape(b, n, self.dim)\n        return self.out(context) 多头到底在做什么 把向量切成多个头，相当于让模型在多个子空间里分别计算相关性。每个头的维度更小，计算量相近，但可以同时捕捉不同的依赖关系。最后把各头的结果拼接并做一次线性变换，融合成统一表示。 输入形状为 (batch, seq_len, dim)，注意力不改变这个形状。 缩放因子使用每个头的维度，而不是总维度。 softmax 在最后一维做归一化，保证每个 query 的权重之和为 1。 mask 要在 softmax 之前加上负无穷，而不是之后置零。 公式只是压缩过的描述，张量形状才是实现时的坐标系。"}, {"title": "课程项目复盘：校园二手交易平台的技术取舍", "summary": "一个小型全栈项目里，真正花时间的不是页面，而是身份、数据一致性和部署边界。", "date": "2026-09-19", "category": "工程实践", "url": "/blog/campus-market-retrospective/", "text": "课程项目复盘：校园二手交易平台的技术取舍 一个小型全栈项目里，真正花时间的不是页面，而是身份、数据一致性和部署边界。 这是一个课程内的团队项目：把校园里的闲置物品发布出来，支持浏览、筛选和线下联系。功能不复杂，但第一次把前端、接口和数据库串起来，暴露了很多课堂里看不到的问题。 范围先于功能 最初的需求清单里有聊天、在线支付和信用评分，讨论后全部砍掉。课程周期只有六周，与其做一半，不如把发布、检索和联系方式做完整。最后保留下来的只有三个核心动作：发布物品、按条件查找、联系卖家。 数据模型上的两个选择 物品状态用枚举而不是布尔值：可售、已预订、已完成，方便后续扩展。 图片单独存表，不与物品字段混在一起，避免一行记录过宽。 所有查询都从物品表出发，避免为列表页做多表联查。 这些选择看起来很基础，但到后期加筛选条件时，改动量明显小于一开始把所有字段塞进一张表。 做对与做错的 做对：先约定接口字段与错误码，前后端并行开发时少了很多返工。 做对：列表页只返回卡片需要的字段，详情页再请求完整数据。 做错：早期没有统一分页参数，导致几个列表实现各自处理页码。 做错：把筛选条件拼进字符串查询，后来改成参数化查询才堵住隐患。 项目复盘最有价值的部分，不是功能列表，而是下一次可以提前避开的坑。"}];

// No_EZ_Log site JS: code copy buttons, blog filtering, live search, local comments.
(function(){
  // Copy buttons on code blocks
  document.querySelectorAll('pre').forEach(function(pre){
    var b=document.createElement('button'); b.className='copybtn'; b.type='button'; b.textContent='复制';
    b.onclick=function(){ var t=pre.querySelector('code').innerText;
      (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject())
      .then(function(){b.textContent='已复制';setTimeout(function(){b.textContent='复制'},1500);})
      .catch(function(){var r=document.createRange();r.selectNode(pre.querySelector('code'));
        var s=getSelection();s.removeAllRanges();s.addRange(r);document.execCommand('copy');s.removeAllRanges();
        b.textContent='已复制';setTimeout(function(){b.textContent='复制'},1500);}); };
    pre.appendChild(b);
  });
  // Blog list filtering (category/tag chips + sort)
  var list=document.getElementById('article-list');
  if(list){
    var cards=Array.prototype.slice.call(list.querySelectorAll('.card'));
    var cat='', tag='', sort='new';
    function apply(){
      cards.forEach(function(c){
        var ok=(!cat||c.dataset.category===cat)&&(!tag||c.dataset.tags.split(',').indexOf(tag)>=0);
        c.style.display=ok?'':'none';
      });
      var vis=cards.filter(function(c){return c.style.display!=='none';});
      vis.sort(function(a,b){return sort==='new'?b.dataset.date.localeCompare(a.dataset.date):a.dataset.date.localeCompare(b.dataset.date);});
      vis.forEach(function(c){list.appendChild(c);});
      var n=document.getElementById('count'); if(n) n.textContent='共 '+vis.length+' 篇';
    }
    document.querySelectorAll('[data-cat]').forEach(function(ch){
      ch.onclick=function(){ cat=(cat===ch.dataset.cat)?'':ch.dataset.cat;
        document.querySelectorAll('[data-cat]').forEach(function(x){x.classList.toggle('on',x.dataset.cat===cat&&cat!=='');});
        apply(); };
    });
    document.querySelectorAll('[data-tag]').forEach(function(ch){
      ch.onclick=function(){ tag=(tag===ch.dataset.tag)?'':ch.dataset.tag;
        document.querySelectorAll('[data-tag]').forEach(function(x){x.classList.toggle('on',x.dataset.tag===tag&&tag!=='');});
        apply(); };
    });
    var s=document.getElementById('sort'); if(s) s.onchange=function(){sort=s.value;apply();};
  }
  // Live search (search page + header box if present)
  var idx=window.SITE_INDEX||[];
  function snippet(text,q){
    var i=text.toLowerCase().indexOf(q.toLowerCase());
    if(i<0) return text.slice(0,120);
    var a=Math.max(0,i-40), b=Math.min(text.length,i+q.length+80);
    return (a>0?'…':'')+text.slice(a,b)+(b<text.length?'…':'');
  }
  function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
  function hi(s,q){ if(!q) return esc(s); return esc(s).replace(new RegExp('('+q.replace(/[.*+?^${}()|[\]\\]/g,'\$&')+')','ig'),'<mark>$1</mark>'); }
  function runSearch(q,box){
    q=(q||'').trim(); if(!box) return;
    if(!q){ box.innerHTML='<p class="note">输入标题或正文关键词，实时搜索文章。</p>'; return; }
    var res=idx.filter(function(a){ return (a.title+' '+a.summary+' '+a.text).toLowerCase().indexOf(q.toLowerCase())>=0; });
    if(!res.length){ box.innerHTML='<p>没有找到包含“'+esc(q)+'”的文章。</p>'; return; }
    box.innerHTML=res.map(function(a){
      return '<div class="card"><h2><a href="'+a.url+'">'+hi(a.title,q)+'</a></h2><p class="meta">'+a.date+' · '+a.category+'</p><p>'+hi(snippet(a.text,q),q)+'</p></div>';
    }).join('');
  }
  var sq=document.getElementById('search-q'), sr=document.getElementById('search-results');
  if(sq&&sr){
    var start=new URLSearchParams(location.search).get('q')||'';
    if(start){ sq.value=start; runSearch(start,sr); }
    sq.addEventListener('input',function(){ runSearch(sq.value,sr);
      var u=new URL(location.href); u.searchParams.set('q',sq.value); history.replaceState(null,'',u); });
  }
  // Local-only comments
  var form=document.getElementById('comment-form');
  if(form){
    var slug=form.dataset.slug, key='noezlog-comments-'+slug;
    var boxEl=document.getElementById('comment-list');
    function load(){ try{return JSON.parse(localStorage.getItem(key)||'[]');}catch(e){return [];} }
    function render(){
      var cs=load();
      boxEl.innerHTML=cs.length?cs.map(function(c){
        return '<div class="comment"><p class="meta">'+esc(c.name)+' · '+esc(c.date)+'</p><p>'+esc(c.text)+'</p></div>';
      }).join(''):'<p class="note">还没有留言，写下第一条吧。</p>';
    }
    render();
    form.addEventListener('submit',function(e){
      e.preventDefault();
      var name=document.getElementById('comment-name').value.trim()||'访客';
      var text=document.getElementById('comment-text').value.trim();
      if(!text) return;
      var cs=load(); cs.push({name:name,text:text,date:new Date().toISOString().slice(0,10)});
      try{localStorage.setItem(key,JSON.stringify(cs));}catch(err){}
      document.getElementById('comment-text').value=''; render();
    });
  }
})();
