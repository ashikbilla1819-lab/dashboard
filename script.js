// ----- Login -----
function login(){
  const user = document.getElementById("username").value;
  const pass = document.getElementById("password").value;
  if(!user || !pass){ alert("Fill all fields"); return; }
  localStorage.setItem("user", user);
  window.location.href="dashboard.html";
}

function logout(){
  localStorage.removeItem("user");
  window.location.href="index.html";
}

// ----- Employee Management -----
let employees = JSON.parse(localStorage.getItem("employees")||"[]");
let attendance = JSON.parse(localStorage.getItem("attendance")||"{}");

function addEmployee(){
  const emp = {
    id: document.getElementById("emp_id").value,
    name: document.getElementById("name").value,
    father: document.getElementById("father").value,
    mother: document.getElementById("mother").value,
    phone: document.getElementById("phone").value,
    address: document.getElementById("address").value
  };
  if(!emp.id || !emp.name){ alert("ID & Name required"); return; }
  employees.push(emp);
  localStorage.setItem("employees", JSON.stringify(employees));
  alert("Employee Added");
  clearForm();
  showAttendance();
}

// Clear form inputs
function clearForm(){
  ["emp_id","name","father","mother","phone","address"].forEach(id=>document.getElementById(id).value="");
}

// ----- Search -----
function searchEmployee(){
  const term = document.getElementById("search").value.toLowerCase();
  const results = document.getElementById("searchResults");
  results.innerHTML="";
  employees.filter(e=>e.id.toLowerCase().includes(term) || e.name.toLowerCase().includes(term) || e.phone.includes(term))
           .forEach(e=>{
             results.innerHTML += `<p>${e.id} | ${e.name} | ${e.phone}</p>`;
           });
}

// ----- Attendance -----
function showAttendance(){
  const date = document.getElementById("date").value;
  if(!date) return;
  const present = document.getElementById("presentList");
  const absent = document.getElementById("absentList");
  present.innerHTML=""; absent.innerHTML="";
  employees.forEach(emp=>{
    const status = attendance[date]?.[emp.id] || "Absent";
    const li = document.createElement("li");
    li.textContent = `${emp.id} | ${emp.name}`;
    li.onclick = ()=> toggleAttendance(date, emp.id);
    if(status==="Present") present.appendChild(li);
    else absent.appendChild(li);
  });
}

// Toggle Attendance
function toggleAttendance(date, id){
  if(!attendance[date]) attendance[date]={};
  attendance[date][id] = attendance[date][id]==="Present"?"Absent":"Present";
  localStorage.setItem("attendance", JSON.stringify(attendance));
  showAttendance();
}

// ----- All Employees History -----
function showAllEmployees(){
  const div = document.getElementById("allEmployees");
  div.innerHTML="";
  employees.forEach(emp=>{
    const empDiv = document.createElement("div");
    empDiv.style.border="1px solid #ccc"; 
    empDiv.style.margin="5px"; 
    empDiv.style.padding="5px"; 
    empDiv.style.borderRadius="5px";

    // Bio-data
    let bio = `<b>${emp.id} | ${emp.name}</b><br>
               Father: ${emp.father} <br>
               Mother: ${emp.mother} <br>
               Phone: ${emp.phone} <br>
               Address: ${emp.address}<br><br>`;

    // Attendance history
    let history="";
    for(let d in attendance){
      if(attendance[d][emp.id]){
        history+=`${d}: ${attendance[d][emp.id]}<br>`;
      }
    }
    if(!history) history="No attendance yet";

    empDiv.innerHTML = bio + `<b>Attendance History:</b><br>` + history;
    div.appendChild(empDiv);
  });
}

// ----- Export Excel -----
function exportExcel(){
  let data="Date,ID,Name,Status\n";
  for(let d in attendance){
    for(let id in attendance[d]){
      const emp = employees.find(e=>e.id===id);
      data+=`${d},${id},${emp?.name||""},${attendance[d][id]}\n`;
    }
  }
  const blob = new Blob([data], {type:"text/csv"});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download="attendance.csv";
  a.click();
}

// ----- Export PDF -----
function exportPDF(){
  const doc = new jsPDF();
  let y=10;
  doc.setFontSize(14);
  doc.text("Attendance Report",10,y); y+=10;
  for(let d in attendance){
    doc.setFontSize(12);
    doc.text(d,10,y); y+=7;
    for(let id in attendance[d]){
      const emp = employees.find(e=>e.id===id);
      doc.text(`${id} | ${emp?.name||""} | ${attendance[d][id]}`,12,y);
      y+=6;
      if(y>280){ doc.addPage(); y=10; }
    }
  }
  doc.save("attendance.pdf");
}
