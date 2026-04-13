import React, { useState, useContext } from "react";
import { AuthContext } from '../context/AuthContext';

function CaseSimulation() {
  const { user } = useContext(AuthContext);
  const [type, setType] = useState("");
  const [result, setResult] = useState(null);

  const simulatePublic = () => {
    if (type === "cyber") {
      setResult({
        title: "Cyber Crime Offense",
        punishment: "Varies from fines to 3-5 years imprisonment under IT Act (Section 66/67).",
        procedure: "Report filed -> Investigation by Cyber Cell -> Seizure of digital evidence -> Charge Sheet -> Trial.",
        time: "Approx 1.5 - 3 years depending on technical evidence complexity."
      });
    } else if (type === "criminal") {
      setResult({
        title: "Criminal Offense",
        punishment: "Dependent on IPC Section. Can range from fines to life imprisonment.",
        procedure: "FIR -> Police Investigation -> Remand -> Bail Hearing -> Trial -> Verdict.",
        time: "Approx 2 - 5 years on average."
      });
    } else if (type === "civil") {
      setResult({
        title: "Civil Dispute",
        punishment: "Monetary compensation, injunctions, or specific performance orders. No imprisonment (typically).",
        procedure: "Drafting Suit -> Filing -> Summons -> Written Statement -> Framing of Issues -> Evidence -> Arguments.",
        time: "Approx 3 - 7 years due to heavy pendency and documentation requirements."
      });
    } else {
       setResult(null);
    }
  };

  if (!user || user.role === 'Public') {
     return (
       <div className="container app-container mt-5">
         <h2 className="fw-bold mb-4">Legal Explanation Portal</h2>
         <p className="text-muted mb-4">Use this tool to understand general procedures, timelines, and legal frameworks for different types of cases.</p>
         
         <div className="card shadow-sm border-0 p-4 mb-4">
           <select className="form-select mb-4" onChange={(e) => setType(e.target.value)}>
             <option value="">Select Case Type to Analyze...</option>
             <option value="criminal">Criminal Offense</option>
             <option value="cyber">Cyber Crime</option>
             <option value="civil">Civil Dispute</option>
           </select>
           <button className="btn btn-primary" onClick={simulatePublic}>Analyze Framework</button>
         </div>

         {result && (
           <div className="card shadow border-0 bg-light p-4 rounded-4">
             <h4 className="fw-bold text-dark">{result.title}</h4>
             <hr />
             <p><strong><span className="text-danger">Punishment / Resolution:</span></strong> {result.punishment}</p>
             <p><strong><span className="text-primary">General Procedure:</span></strong> {result.procedure}</p>
             <p><strong><span className="text-success">Est. Timeline:</span></strong> {result.time}</p>
             <p className="small text-muted mt-3">Note: This is a generalized simulation tool and does not replace official legal consultation.</p>
           </div>
         )}
       </div>
     );
  } else {
     // View for Judges & Lawyers
     return (
       <div className="container app-container mt-5">
          <h2 className="fw-bold mb-4">Legal Resources & Codes Reference</h2>
          <p className="text-muted border-bottom pb-4">Internal digital ledger for fast legal definitions, precedents, and evidence handling procedures.</p>

          <div className="row mt-4">
              <div className="col-md-6 mb-3">
                 <div className="card border-0 shadow-sm p-4 h-100">
                    <h5 className="fw-bold">Information Technology Act, 2000</h5>
                    <p className="small text-muted">Quick reference for Section 66 (Computer related offenses) and Section 67 (Publishing obscene information).</p>
                    <a href="https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf" target="_blank" rel="noreferrer" className="btn btn-sm btn-outline-dark mt-auto max-w-content">View Document</a>
                 </div>
              </div>
              <div className="col-md-6 mb-3">
                 <div className="card border-0 shadow-sm p-4 h-100">
                    <h5 className="fw-bold">Bharatiya Nyaya Sanhita (New IPC)</h5>
                    <p className="small text-muted">Browse the modernized penal codes and updated classifications for criminal trials.</p>
                    <a href="https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf" target="_blank" rel="noreferrer" className="btn btn-sm btn-outline-dark mt-auto max-w-content">View Document</a>
                 </div>
              </div>
              <div className="col-md-6 mb-3">
                 <div className="card border-0 shadow-sm p-4 h-100">
                    <h5 className="fw-bold">Civil Procedure Code (CPC)</h5>
                    <p className="small text-muted">Summary of summons, injunctions, and civil evidence framing techniques.</p>
                    <a href="https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf" target="_blank" rel="noreferrer" className="btn btn-sm btn-outline-dark mt-auto max-w-content">View Document</a>
                 </div>
              </div>
              <div className="col-md-6 mb-3">
                 <div className="card border-0 shadow-sm p-4 h-100 bg-sand-50">
                    <h5 className="fw-bold">Evidence Verification Ledger</h5>
                    <p className="small text-muted">Platform guidelines on acceptable digital hash proofs from the forensics department.</p>
                    <a href="https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf" target="_blank" rel="noreferrer" className="btn btn-sm btn-primary mt-auto max-w-content">View Guidelines</a>
                 </div>
              </div>
          </div>
       </div>
     );
  }
}

export default CaseSimulation;