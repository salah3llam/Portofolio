// TEMPORARY diagnostics (delete when the iPhone issue is solved): when the page is opened with ?diag=1 it reports
// how far it gets (stages, section, scroll, errors) here, and Vercel's runtime logs keep the lines.
module.exports = (req, res) => {
  try {
    const body = typeof req.body === "string" ? req.body : JSON.stringify(req.body || {});
    console.log("[diag]", body.slice(0, 1500));
  } catch (e) {}
  res.status(204).end();
};
