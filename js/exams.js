Class.tabs.exams=(c,b,draw)=>{
 b.innerHTML=`<div class="tools two"><button class="btn" id="en" data-xnew><i data-lucide="plus"></i>آزمون جدید</button><button class="btn o" id="xbank-go"><i data-lucide="library"></i>بانک سؤال</button></div>${Exam.list(c)}`;
 b.onclick=e=>{
  if(e.target.closest('#xbank-go'))return App.go('bank');
  Exam.click(e,c,draw);
 };
};
