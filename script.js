
const district = document.getElementById("district");
const department = document.getElementById("department");
const risk = document.getElementById("risk");

const total = document.getElementById("total");
const count = document.getElementById("count");
const high = document.getElementById("high");
const repeat = document.getElementById("repeat");
const reopened = document.getElementById("reopened");

const rows = document.getElementById("rows");
const detail = document.getElementById("detail");
const chart = document.getElementById("chart");
const reset = document.getElementById("reset");

const data = [
{
id:"CL-01", problem:"Recurring water supply disruption",
district:"Bhopal", ward:"Ward 12",
department:"Water Department", category:"Water Supply",
n:127, r:76, o:21, risk:"High", days:30,
evidence:"127 reports in the sample cluster; 76 have a repeat indicator and 21 are marked reopened.",
cause:"Possible pipeline damage, inadequate pumping capacity, or irregular supply scheduling.",
action:"Inspect distribution pipeline and pump logs; compare supply timings with complaint dates; record field-verification results."
},
{
id:"CL-02", problem:"Frequent electricity interruptions",
district:"Bhopal", ward:"Ward 8",
department:"Electricity Department", category:"Electricity",
n:83, r:58, o:17, risk:"High", days:15,
evidence:"High complaint volume from one ward, including repeated and reopened records.",
cause:"Possible feeder, transformer loading, or local distribution fault.",
action:"Review outage logs, transformer loading and voltage records; schedule a site inspection if supported by evidence."
},
{
id:"CL-03", problem:"Garbage collection delays",
district:"Indore", ward:"Ward 5",
department:"Municipal Corporation", category:"Sanitation",
n:64, r:39, o:9, risk:"Medium", days:30,
evidence:"Repeated sanitation complaints associated with one ward.",
cause:"Possible collection-route gaps, missed pickup schedules, or insufficient vehicle availability.",
action:"Compare route completion logs with pickup schedules and vehicle availability."
},
{
id:"CL-04", problem:"Damaged road and potholes",
district:"Jabalpur", ward:"Ward 14",
department:"Public Works Department", category:"Roads",
n:52, r:31, o:8, risk:"Watch", days:45,
evidence:"Multiple road-condition complaints linked to the same locality.",
cause:"Possible incomplete repair work or recurring surface damage.",
action:"Inspect the site and review prior work orders, repair dates and completion records."
},
{
id:"CL-05", problem:"Delayed pension payments",
district:"Gwalior", ward:"Ward 3",
department:"Social Welfare Department", category:"Pension",
n:47, r:28, o:12, risk:"Medium", days:30,
evidence:"Repeated pension-delay reports and comparatively high reopened count.",
cause:"Possible verification backlog, payment processing delay, or beneficiary-record mismatch.",
action:"Audit anonymised application stages and payment status to locate the delay."
},
{
id:"CL-06", problem:"Medicine availability at health centre",
district:"Chhatarpur", ward:"Ward 7",
department:"Health Department", category:"Healthcare",
n:39, r:22, o:6, risk:"Watch", days:30,
evidence:"Multiple medicine availability complaints from the same service area.",
cause:"Possible stock replenishment or inventory reporting issue.",
action:"Review stock registers, replenishment schedules and essential-medicine availability."
},
{
id:"CL-07", problem:"Low water pressure",
district:"Indore", ward:"Ward 13",
department:"Water Department", category:"Water Supply",
n:35, r:19, o:4, risk:"Watch", days:14,
evidence:"Several reports of low pressure in a geographically related area.",
cause:"Possible pressure imbalance, valve issue, or demand variation.",
action:"Measure pressure at multiple points and inspect valves and distribution timings."
},
{
id:"CL-08", problem:"Blocked drainage",
district:"Bhopal", ward:"Ward 4",
department:"Municipal Corporation", category:"Sanitation",
n:31, r:17, o:5, risk:"Watch", days:21,
evidence:"Reports describe recurring drainage issues in one ward.",
cause:"Possible recurring blockage or insufficient drain maintenance.",
action:"Inspect the drain segment and compare cleaning schedules with repeat reports."
},
{
id:"CL-09", problem:"Incomplete road repair",
district:"Chhatarpur", ward:"Ward 11",
department:"Public Works Department", category:"Roads",
n:24, r:10, o:3, risk:"Watch", days:45,
evidence:"Smaller recurring set of complaints about the same road service.",
cause:"Possible pending work order or repair completion gap.",
action:"Verify work-order status and conduct a physical completion check."
},
{
id:"CL-10", problem:"Doctor availability",
district:"Gwalior", ward:"Ward 9",
department:"Health Department", category:"Healthcare",
n:19, r:8, o:2, risk:"Watch", days:30,
evidence:"Repeated service-access complaints associated with one health-centre catchment.",
cause:"Possible staffing, roster communication, or service-hour issue.",
action:"Review duty rosters and facility attendance records through authorised processes."
},
{
id:"CL-11", problem:"Voltage fluctuation",
district:"Jabalpur", ward:"Ward 2",
department:"Electricity Department", category:"Electricity",
n:17, r:6, o:1, risk:"Watch", days:14,
evidence:"A smaller cluster of similar voltage-related reports.",
cause:"Possible local voltage regulation or distribution issue.",
action:"Check voltage readings and distribution equipment before assigning a cause."
},
{
id:"CL-12", problem:"Pension application pending",
district:"Bhopal", ward:"Ward 16",
department:"Social Welfare Department", category:"Pension",
n:14, r:5, o:1, risk:"Watch", days:30,
evidence:"Repeated reports about pension applications remaining pending.",
cause:"Possible documentation or workflow-stage delay.",
action:"Review anonymised application timestamps and communicate missing requirements clearly."
}
];

const pct = c => 100 * c.r / c.n;
const fmt = n => n.toLocaleString("en-IN");

const colors = {
"Water Supply":"#2878b5",
"Electricity":"#e09b32",
"Sanitation":"#23936b",
"Roads":"#8056ad",
"Pension":"#c45c75",
"Healthcare":"#4f8c9b"
};

function setup() {
    [...new Set(data.map(x => x.district))]
        .sort()
        .forEach(x => district.add(new Option(x, x)));

    [...new Set(data.map(x => x.department))]
        .sort()
        .forEach(x => department.add(new Option(x, x)));
}

function filtered() {
    return data.filter(c =>
        (district.value === "All" || c.district === district.value) &&
        (department.value === "All" || c.department === department.value) &&
        (risk.value === "All" || c.risk === risk.value)
    );
}

function details(c) {
    detail.innerHTML = `
        <h3>${c.id} · ${c.problem}</h3>

        <p>
            <span class="pill ${c.risk}">
                ${c.risk} risk
            </span>
        </p>

        <p>
            <b>Location:</b> ${c.ward}, ${c.district}<br>
            <b>Department:</b> ${c.department}<br>
            <b>Observation window:</b> ${c.days} days
        </p>

        <p>
            <b>Complaints:</b> ${c.n}
            &nbsp;
            <b>Repeat indicator:</b> ${pct(c).toFixed(1)}%
            &nbsp;
            <b>Reopened:</b> ${c.o}
        </p>

        <p>
            <b>Evidence summary</b><br>
            ${c.evidence}
        </p>

        <p>
            <b>Possible root cause</b><br>
            ${c.cause}
        </p>

        <p>
            <b>Suggested preventive investigation</b><br>
            ${c.action}
        </p>

        <p style="color:#8a5b08">
            <b>Human verification required:</b>
            This is an illustrative hypothesis, not a confirmed cause.
        </p>
    `;
}

function render() {

    let a = filtered();

    let n = a.reduce((s,c) => s+c.n, 0);
    let r = a.reduce((s,c) => s+c.r, 0);
    let o = a.reduce((s,c) => s+c.o, 0);

    total.textContent = fmt(n);
    count.textContent = a.length;

    high.textContent =
        a.filter(c => c.risk === "High").length;

    repeat.textContent =
        n ? (100*r/n).toFixed(1)+"%" : "0%";

    reopened.textContent = fmt(o);

    rows.innerHTML = a.map(c => `
        <tr data-id="${c.id}" style="cursor:pointer">
            <td><b>${c.id}</b></td>
            <td>${c.problem}</td>
            <td>${c.district}, ${c.ward}</td>
            <td>${c.department}</td>
            <td>${c.n}</td>
            <td>${pct(c).toFixed(1)}%</td>
            <td>${c.o}</td>
            <td>
                <span class="pill ${c.risk}">
                    ${c.risk}
                </span>
            </td>
        </tr>
    `).join("");

    rows.querySelectorAll("tr").forEach(tr => {
        tr.onclick = () =>
            details(a.find(c => c.id === tr.dataset.id));
    });

    const cats = [...new Set(a.map(c => c.category))];

    const traces = cats.map(cat => {

        let z = a.filter(c => c.category === cat);

        return {
            type: "scatter",
            mode: "markers+text",
            name: cat,

            x: z.map(c => c.n),
            y: z.map(pct),

            text: z.map(c => c.id),
            textposition: "top center",

            customdata: z.map(c => c.id),

            marker: {
                size: z.map(c => Math.max(14, Math.sqrt(c.o+1)*9)),
                color: colors[cat],
                opacity: 0.85,
                line: {
                    color: "#fff",
                    width: 1.5
                }
            },

            hovertemplate:
                "<b>%{customdata}</b><br>" +
                "Complaints: %{x}<br>" +
                "Repeat rate: %{y:.1f}%" +
                "<extra>" + cat + "</extra>"
        };
    });

    Plotly.newPlot(
        "chart",
        traces,
        {
            margin: {l:55, r:15, t:10, b:55},
            paper_bgcolor: "#fff",
            plot_bgcolor: "#fff",

            xaxis: {
                title: "Complaint volume",
                gridcolor: "#edf1f6"
            },

            yaxis: {
                title: "Repeat-indicator rate (%)",
                range: [0,100],
                gridcolor: "#edf1f6"
            },

            legend: {
                orientation: "h",
                y: -0.25
            },

            font: {
                family: "Arial",
                color: "#34445b"
            }

        },
        {responsive:true}
    );

    chart.on("plotly_click", ev => {
        let id = ev.points[0].customdata;
        details(a.find(c => c.id === id));
    });

    if (a.length) {
        details(a[0]);
    } else {
        detail.textContent = "No clusters match these filters.";
    }
}

setup();

["district", "department", "risk"].forEach(id => {
    document.getElementById(id)
        .addEventListener("change", render);
});

reset.onclick = () => {
    district.value = "All";
    department.value = "All";
    risk.value = "All";
    render();
};

render();
