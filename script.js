const algorithms = {
  bubble: {name:'Nổi bọt', english:'Bubble Sort', intro:'So sánh hai phần tử liền kề và đổi chỗ nếu chúng sai thứ tự. Sau mỗi lượt, phần tử lớn nhất trong đoạn đang xét nằm ở cuối đoạn.', steps:['Duyệt đoạn chưa sắp xếp từ trái sang phải.','Đổi chỗ hai phần tử liền kề nếu số bên trái lớn hơn.','Thu hẹp đoạn xét. Dừng nếu cả lượt không có lần đổi chỗ nào.'], metrics:['O(n)','O(n²)','O(n²)','O(1)','Có']},
  selection: {name:'Chọn', english:'Selection Sort', intro:'Tìm phần tử nhỏ nhất trong đoạn chưa sắp xếp rồi đưa nó về đầu đoạn.', steps:['Chọn vị trí đầu tiên chưa được sắp xếp.','Quét phần còn lại để tìm giá trị nhỏ nhất.','Đổi chỗ nếu cần, rồi chuyển sang vị trí tiếp theo.'], metrics:['O(n²)','O(n²)','O(n²)','O(1)','Không']},
  insertion: {name:'Chèn', english:'Insertion Sort', intro:'Mở rộng đoạn đã sắp xếp bằng cách chèn từng phần tử mới vào đúng vị trí, giống như xếp bài trên tay.', steps:['Giữ lại giá trị cần chèn.','Dịch các phần tử lớn hơn giá trị đó sang phải.','Ghi giá trị đã giữ vào chỗ trống.'], metrics:['O(n)','O(n²)','O(n²)','O(1)','Có']},
  merge: {name:'Trộn', english:'Merge Sort', intro:'Chia dãy thành các đoạn nhỏ, sắp xếp từng đoạn rồi trộn các đoạn đã có thứ tự.', steps:['Chia đôi cho đến khi mỗi đoạn chỉ còn một phần tử.','So sánh hai phần tử đầu của hai đoạn đã sắp xếp và lấy số nhỏ hơn.','Ghi kết quả trộn trở lại dãy. Lặp lại tới khi trộn xong toàn bộ.'], metrics:['O(n log n)','O(n log n)','O(n log n)','O(n)','Có']}
};
const labels = ['Tốt nhất','Trung bình','Xấu nhất','Bộ nhớ phụ','Ổn định'];
function trace(values, algorithm) {
  const a = [...values];
  let comparisons = 0, writes = 0;
  const frames = [];
  const record = (kind, indices, note) => frames.push({values:[...a],kind,indices,note,comparisons,writes});
  const compare = (indices, left, right, suffix = '') => {
    comparisons++;
    record('compare', indices, 'So sánh ' + left + ' với ' + right + suffix + '.');
  };
  const write = (index, value, note) => {
    a[index] = value;
    writes++;
    record('write', [index], note);
  };
  const swap = (i,j) => {
    const left = a[i], right = a[j];
    [a[i],a[j]] = [right,left];
    writes += 2;
    record('write',[i,j],'Đổi chỗ ' + left + ' và ' + right + '.');
  };
  record('',[],'Dãy ban đầu. Chọn Chạy hoặc Bước tiếp để bắt đầu.');
  if (algorithm === 'bubble') {
    for (let end = a.length - 1; end > 0; end--) {
      let changed = false;
      for (let i = 0; i < end; i++) {
        compare([i,i+1],a[i],a[i+1]);
        if (a[i] > a[i+1]) {
          swap(i,i+1);
          changed = true;
        }
      }
      if (!changed) break;
    }
  }
  if (algorithm === 'selection') {
    for (let i = 0; i < a.length - 1; i++) {
      let min = i;
      for (let j = i + 1; j < a.length; j++) {
        compare([min,j],a[min],a[j]);
        if (a[j] < a[min]) min = j;
      }
      if (min !== i) swap(i,min);
    }
  }
  if (algorithm === 'insertion') {
    for (let i = 1; i < a.length; i++) {
      const value = a[i];
      let j = i - 1;
      while (j >= 0) {
        compare([j],a[j],value,' (giá trị đang giữ)');
        if (a[j] <= value) break;
        write(j+1,a[j],'Dịch ' + a[j] + ' sang phải. Giá trị đang giữ là ' + value + '.');
        j--;
      }
      if (j+1 !== i) write(j+1,value,'Chèn ' + value + ' vào vị trí ' + (j+2) + '.');
    }
  }
  if (algorithm === 'merge') {
    function sort(start,end) {
      if (end-start < 2) return;
      const middle = Math.floor((start+end)/2);
      sort(start,middle);
      sort(middle,end);
      const left = a.slice(start,middle), right = a.slice(middle,end);
      let i = 0, j = 0;
      const merged = [];
      while (i < left.length && j < right.length) {
        compare([start+i,middle+j],left[i],right[j]);
        merged.push(left[i] <= right[j] ? left[i++] : right[j++]);
      }
      merged.push(...left.slice(i), ...right.slice(j));
      merged.forEach((value,index) => write(start+index,value,'Ghi ' + value + ' vào vị trí ' + (start+index+1) + ' trong đoạn trộn.'));
    }
    sort(0,a.length);
  }
  record('done',[],'Đã sắp xếp tăng dần. Kết quả: ' + a.join(', ') + '.');
  return frames;
}
const byId = id => document.getElementById(id);
let algorithm = 'bubble', cursor = 0, timer = null, frames;
let values = [42,78,26,63,35,91,54,18];
const delays = [1150,800,500,275,125];
for (const [key,item] of Object.entries(algorithms)) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = item.name;
  button.dataset.algorithm = key;
  button.onclick = () => { algorithm = key; restart(); };
  byId('choices').append(button);
  const row = document.createElement('tr');
  for (const [index, value] of [item.name,...item.metrics].entries()) {
    const cell = document.createElement(index === 0 ? 'th' : 'td');
    if (index === 0) cell.scope = 'row';
    cell.textContent = value;
    row.append(cell);
  }
  byId('comparison-table').append(row);
}
function render() {
  const frame = frames[cursor];
  const min = Math.min(0,...values), max = Math.max(0,...values);
  byId('chart').setAttribute('aria-label','Dãy số hiện tại: ' + frame.values.join(', '));
  byId('chart').replaceChildren(...frame.values.map((value,index) => {
    const slot = document.createElement('div');
    slot.className = 'slot';
    const bar = document.createElement('div');
    bar.className = 'bar';
    if (frame.kind === 'done' || frame.indices.includes(index)) bar.classList.add(frame.kind);
    bar.style.height = (9 + 85 * (value-min) / (max-min || 1)) + '%';
    const number = document.createElement('span');
    number.textContent = value;
    bar.append(number);
    slot.append(bar);
    return slot;
  }));
  byId('step').textContent = cursor + ' / ' + (frames.length-1);
  byId('comparisons').textContent = frame.comparisons;
  byId('writes').textContent = frame.writes;
  byId('caption').textContent = frame.note;
  byId('caption').setAttribute('aria-live', timer === null ? 'polite' : 'off');
  byId('prev').disabled = cursor === 0;
  byId('next').disabled = cursor === frames.length-1;
  byId('play').textContent = timer !== null ? 'Tạm dừng' : cursor === frames.length-1 ? 'Chạy lại' : 'Chạy';
}
function pause() {
  clearInterval(timer);
  timer = null;
}
function play() {
  timer = setInterval(() => {
    cursor++;
    if (cursor === frames.length-1) pause();
    render();
  },delays[Number(byId('speed').value)-1]);
}
function restart() {
  pause();
  cursor = 0;
  frames = trace(values,algorithm);
  const item = algorithms[algorithm];
  byId('algorithm').textContent = 'Sắp xếp ' + item.name.toLowerCase();
  byId('intro').textContent = item.english + '. ' + item.intro;
  byId('instructions').replaceChildren(...item.steps.map(step => {
    const li = document.createElement('li');
    li.textContent = step;
    return li;
  }));
  byId('complexity').replaceChildren(...labels.flatMap((label,index) => {
    const term = document.createElement('dt'), description = document.createElement('dd');
    term.textContent = label;
    description.textContent = item.metrics[index];
    return [term,description];
  }));
  for (const button of byId('choices').children) button.setAttribute('aria-pressed', button.dataset.algorithm === algorithm);
  render();
}
byId('play').onclick = () => {
  if (timer !== null) pause();
  else {
    if (cursor === frames.length-1) cursor = 0;
    play();
  }
  render();
};
byId('speed').oninput = () => {
  if (timer !== null) {
    pause();
    play();
  }
};
function seek(direction) {
  pause();
  cursor = Math.max(0,Math.min(frames.length-1,cursor+direction));
  render();
}
byId('prev').onclick = () => seek(-1);
byId('next').onclick = () => seek(1);
byId('reset').onclick = () => seek(-cursor);
function setValues(nextValues) {
  values = nextValues;
  byId('numbers').value = values.join(', ');
  byId('numbers').removeAttribute('aria-invalid');
  byId('error').textContent = '';
  restart();
}
byId('shuffle').onclick = () => setValues(Array.from({length:values.length}, () => 10 + Math.floor(Math.random()*90)));
byId('form').onsubmit = event => {
  event.preventDefault();
  const input = byId('numbers');
  const raw = input.value.trim();
  const parts = raw.split(/\s*,\s*|\s+/);
  const parsed = parts.map(Number);
  if (parts.length < 2 || parts.length > 16 || parts.some((part,index) => !/^[+-]?\d+$/.test(part) || parsed[index] < -99 || parsed[index] > 999)) {
    input.setAttribute('aria-invalid','true');
    byId('error').textContent = 'Nhập từ 2 đến 16 số nguyên trong khoảng −99 đến 999, cách nhau bằng dấu phẩy hoặc khoảng trắng.';
    return;
  }
  setValues(parsed);
};
restart();
