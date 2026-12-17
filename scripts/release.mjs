import {execFileSync} from 'node:child_process';
import {readFileSync, writeFileSync} from 'node:fs';

const git=(...args)=>execFileSync('git',args,{encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
const numeric=/^\d+\.\d+\.\d+$/;
const candidate=/^v(\d+\.\d+\.\d+)-rc\.([1-9]\d*)$/;
const ledger='CHANGELOG.md';

function snapshotVersion(commit) {
  const read=file=>JSON.parse(git('show',commit+':'+file));
  const {version}=read('package.json'),lock=read('package-lock.json');
  if(!numeric.test(version) || lock.version!==version || lock.packages[''].version!==version)
    throw Error('请核对 package.json 和 package-lock.json 中的版本号。');
  return version;
}

function record(action,arg) {
  const tags=git('tag','--list','v*').split('\n');
  let commit,title,version,tag,event;
  if(action==='review') {
    if(!arg?.trim() || /[\r\n|]/.test(arg))throw Error('请填写单行送审说明，避免使用表格分隔符。');
    if(git('status','--porcelain'))throw Error('工作区有未提交修改，请先核对本次上传对应的代码。');
    commit=git('rev-parse','HEAD');
    version=snapshotVersion(commit);
    const attempts=tags.map(t=>candidate.exec(t)).filter(m=>m?.[1]===version);
    const next=1+Math.max(0,...attempts.map(m=>Number(m[2])));
    tag='v'+version+'-rc.'+next;
    event='提交审核';
    title=arg.trim();
  } else if(action==='publish') {
    const match=candidate.exec(arg);
    if(!match || !tags.includes(arg))throw Error('请指定实际上线的送审标签，例如 v0.3.0-rc.1。');
    const ref='refs/tags/'+arg;
    commit=git('rev-parse','--verify',ref+'^{commit}');
    version=snapshotVersion(commit);
    if(version!==match[1] || git('cat-file','-t',ref)!=='tag')throw Error('送审标签类型或版本与代码不符。');
    tag='v'+version;
    event='正式上线';
    title=git('for-each-ref','--format=%(subject)',ref);
  } else throw Error('请选择 review、publish 或 status。');
  if(tags.includes('v'+version))throw Error('v'+version+' 已有正式标签，不能覆盖。');

  const content=readFileSync(ledger,'utf8');
  const header=/^\| --- \| --- \| --- \| --- \| --- \| --- \|\r?\n/m;
  // 操作示例也会提到正式标签，只检查记录表中的 Git 标签列。
  const rows=content.split(header)[1]?.split(/\r?\n\r?\n/)[0];
  if(rows===undefined || rows.split(/\r?\n/).some(row=>row.split('|')[5]?.trim()==='`'+tag+'`'))
    throw Error('请检查发版记录表头或重复记录。');
  const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai'}).format(new Date());
  const short=git('rev-parse','--short',commit);
  const row=['',date,version,event,title,'`'+tag+'`','`'+short+'`',''].join(' | ').trim();
  const source=action==='publish'?'，对应 '+arg:'';
  git('tag','-a',tag,commit,'-m',title,'-m',date+' 微信小游戏 '+version+' '+event+source);
  writeFileSync(ledger,content.replace(header,h=>h+row+'\n'));
  console.log(row);
  console.log('请提交 CHANGELOG.md 后执行 git push --atomic --no-follow-tags origin main refs/tags/'+tag);
}

try {
  const [action,arg]=process.argv.slice(2);
  if(action==='status') {
    console.log(git('for-each-ref','--sort=-version:refname',
      '--format=%(refname:short)  %(*objectname:short)  %(taggerdate:short)  %(subject)','refs/tags/v*'));
  } else record(action,arg);
} catch(error) {
  console.error(error.stderr || error.message);
  process.exitCode=1;
}
