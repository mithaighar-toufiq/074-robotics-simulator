
"use strict";
var COLS=12,ROWS=9,CELL=60;
var LEVELS=[
 {start:{x:1,y:7,dir:0},goal:{x:10,y:1},obstacles:[[5,4],[6,4],[5,5]]},
 {start:{x:1,y:4,dir:1},goal:{x:10,y:4},obstacles:[[6,0],[6,1],[6,2],[6,3],[6,5],[6,6],[6,7],[6,8],[3,2],[9,6]]},
 {start:{x:1,y:8,dir:0},goal:{x:10,y:0},obstacles:[[3,6],[3,7],[3,5],[6,3],[6,4],[6,5],[8,6],[8,7],[5,1],[9,2]]}
];
var DIRS=[{x:0,y:-1,name:"North"},{x:1,y:0,name:"East"},{x:0,y:1,name:"South"},{x:-1,y:0,name:"West"}];
var KEY="tousi074",levelIdx=0,program=[],robot=null,battery=100,pc=0,running=false,timer=null,completed={};
try{var saved=JSON.parse(localStorage.getItem(KEY)||"{}");
  if(saved.program)program=saved.program;if(saved.completed)completed=saved.completed;
  if(typeof saved.level==="number")levelIdx=Math.min(2,Math.max(0,saved.level));}catch(e){}
function $(id){return document.getElementById(id);}
function save(){try{localStorage.setItem(KEY,JSON.stringify({program:program,completed:completed,level:levelIdx}));}catch(e){}}
function level(){return LEVELS[levelIdx];}
function blocked(x,y){
  if(x<0||y<0||x>=COLS||y>=ROWS)return true;
  return level().obstacles.some(function(o){return o[0]===x&&o[1]===y;});
}
function frontDistance(){
  var d=DIRS[robot.dir],x=robot.x,y=robot.y,n=0;
  while(true){x+=d.x;y+=d.y;if(blocked(x,y))break;n++;}
  return n;
}
function resetRobot(){
  stopRun();var s=level().start;
  robot={x:s.x,y:s.y,dir:s.dir};battery=100;pc=0;
  $("status").textContent="Robot at start. Goal is the yellow cell — program a route.";
  draw();renderProgram();updateSensors();
}
function draw(){
  var cv=$("board"),ctx=cv.getContext("2d");
  ctx.clearRect(0,0,cv.width,cv.height);
  ctx.strokeStyle="#14405f";
  for(var x=0;x<=COLS;x++){ctx.beginPath();ctx.moveTo(x*CELL,0);ctx.lineTo(x*CELL,ROWS*CELL);ctx.stroke();}
  for(var y=0;y<=ROWS;y++){ctx.beginPath();ctx.moveTo(0,y*CELL);ctx.lineTo(COLS*CELL,y*CELL);ctx.stroke();}
  var g=level().goal;
  ctx.fillStyle="#ffd23f";ctx.fillRect(g.x*CELL+6,g.y*CELL+6,CELL-12,CELL-12);
  ctx.fillStyle="#0a1a2f";ctx.font="bold 15px Verdana";ctx.fillText("GOAL",g.x*CELL+8,g.y*CELL+36);
  ctx.fillStyle="#c0392b";
  level().obstacles.forEach(function(o){ctx.fillRect(o[0]*CELL+4,o[1]*CELL+4,CELL-8,CELL-8);});
  // sensor ray
  var d=DIRS[robot.dir],dist=frontDistance();
  ctx.strokeStyle="rgba(127,212,255,.55)";ctx.lineWidth=3;ctx.beginPath();
  ctx.moveTo(robot.x*CELL+30,robot.y*CELL+30);
  ctx.lineTo((robot.x+d.x*dist)*CELL+30,(robot.y+d.y*dist)*CELL+30);ctx.stroke();ctx.lineWidth=1;
  // robot body + heading nose
  ctx.fillStyle="#1e90c9";ctx.beginPath();ctx.arc(robot.x*CELL+30,robot.y*CELL+30,21,0,7);ctx.fill();
  ctx.fillStyle="#fff";ctx.beginPath();
  ctx.arc(robot.x*CELL+30+d.x*14,robot.y*CELL+30+d.y*14,7,0,7);ctx.fill();
}
function updateSensors(){
  $("sensorFront").textContent=frontDistance()+" cells";
  $("sensorHeading").textContent=DIRS[robot.dir].name;
  $("sensorPos").textContent="("+robot.x+", "+robot.y+")";
  $("sensorBatt").textContent=battery+"%";
  $("battBar").style.width=battery+"%";
  var done=Object.keys(completed).filter(function(k){return completed[k];}).length;
  $("progress").textContent="Levels completed: "+done+" / 3"+(completed[levelIdx]?" · this level done":"");
}
var NAMES={F:"Forward",L:"Left",R:"Right",W:"Wait"};
function renderProgram(){
  $("programList").innerHTML=program.length?program.map(function(c,i){
    return '<span class="cmd'+(i<pc?" done":i===pc&&running?" now":"")+'">'+(i+1)+". "+NAMES[c]+
      ' <button class="small alt" data-del="'+i+'" aria-label="Delete command '+(i+1)+'"> <svg width="11" height="11" viewBox="0 0 12 12" aria-hidden="true" style="vertical-align:-1px"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></span>';
  }).join(""):'<span class="empty">Program is empty. Add commands above.</span>';
  Array.prototype.forEach.call(document.querySelectorAll("[data-del]"),function(b){
    b.onclick=function(){program.splice(+b.getAttribute("data-del"),1);save();renderProgram();};});
}
Array.prototype.forEach.call(document.querySelectorAll("[data-cmd]"),function(b){
  b.onclick=function(){
    if(program.length>=60){$("error").textContent="Program limit: 60 commands.";return;}
    $("error").textContent="";program.push(b.getAttribute("data-cmd"));save();renderProgram();
  };
});
$("loadText").onclick=function(){
  var raw=$("programText").value.toUpperCase().replace(/[\s,]+/g,"");
  if(!raw){$("error").textContent="Type a program first, e.g. F F R F.";return;}
  if(/[^FLRW]/.test(raw)){$("error").textContent="Only F, L, R, W commands are allowed.";return;}
  if(raw.length>60){$("error").textContent="Program limit: 60 commands.";return;}
  $("error").textContent="";program=raw.split("");save();renderProgram();
};
$("clearBtn").onclick=function(){program=[];pc=0;save();renderProgram();};
$("levelSel").value=String(levelIdx);
$("levelSel").addEventListener("change",function(){levelIdx=+$("levelSel").value;save();resetRobot();});
$("resetBtn").onclick=resetRobot;
function stopRun(){running=false;if(timer)clearTimeout(timer);timer=null;$("runBtn").disabled=false;}
function execOne(){
  if(pc>=program.length){stopRun();checkEnd();return false;}
  var cmd=program[pc];
  var cost=cmd==="F"?2:1;
  if(battery<cost){$("status").textContent="Battery empty — robot stopped at command "+(pc+1)+". Reset to recharge.";stopRun();draw();updateSensors();renderProgram();return false;}
  battery-=cost;
  if(cmd==="L")robot.dir=(robot.dir+3)%4;
  else if(cmd==="R")robot.dir=(robot.dir+1)%4;
  else if(cmd==="F"){
    var d=DIRS[robot.dir],nx=robot.x+d.x,ny=robot.y+d.y;
    if(blocked(nx,ny)){
      $("status").textContent="Collision! Blocked ahead at command "+(pc+1)+" — run stopped. Fix the program and reset.";
      pc++;stopRun();draw();updateSensors();renderProgram();return false;
    }
    robot.x=nx;robot.y=ny;
  }
  pc++;draw();updateSensors();renderProgram();
  var g=level().goal;
  if(robot.x===g.x&&robot.y===g.y){
    completed[levelIdx]=true;save();updateSensors();
    $("status").textContent="Goal reached in "+pc+" commands with "+battery+"% battery left. Level complete!";
    stopRun();return false;
  }
  if(pc>=program.length){stopRun();checkEnd();return false;}
  return true;
}
function checkEnd(){
  var g=level().goal;
  if(!(robot.x===g.x&&robot.y===g.y))
    $("status").textContent="Program finished — robot is at ("+robot.x+", "+robot.y+"), goal is ("+g.x+", "+g.y+"). Add more commands or reset.";
}
$("stepBtn").onclick=function(){
  if(!program.length){$("error").textContent="Program is empty — add commands first.";return;}
  $("error").textContent="";running=true;execOne();running=false;renderProgram();
};
$("runBtn").onclick=function(){
  if(!program.length){$("error").textContent="Program is empty — add commands first.";return;}
  $("error").textContent="";
  if(pc>=program.length)resetRobot();
  running=true;$("runBtn").disabled=true;renderProgram();
  (function loop(){if(execOne())timer=setTimeout(loop,320);})();
};
resetRobot();
