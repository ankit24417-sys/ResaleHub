import PDFDocument from 'pdfkit';

const GUIDES = {
  'valuation-report': {
    title: '2026 North American Franchise Resale Multiples Report',
    category: 'M&A Market Valuation',
    filename: 'ResaleHub-2026-Valuation-Multiples-Report.pdf',
    summary:
      'Institutional transaction benchmarks compiled from 650+ single-unit and multi-unit franchise resales across QSR, boutique fitness, automotive repair, home services, and senior care.',
    sections: [
      {
        heading: '1. National Valuation Multiples by Industry Sector',
        body: 'Quick Service Restaurants (QSR) trade between 3.2x and 4.1x adjusted Seller Discretionary Earnings (SDE) for unit EBITDA above $300k. Boutique Fitness and Automotive service centers average 3.0x to 3.6x SDE, while recurring Commercial Cleaning and Senior Care territories command 3.5x to 4.4x SDE.',
      },
      {
        heading: '2. Multi-Unit Portfolio Premiums',
        body: 'Portfolios of 3+ contiguous units with store-level general managers typically achieve a 0.5x to 1.0x valuation expansion over single-location owner-operator stores due to centralized oversight and lower corporate overhead per unit.',
      },
      {
        heading: '3. Owner Add-Backs & Financial Recasting',
        body: 'Properly normalized P&L statements add back owner salary, personal health/auto stipends, one-time equipment repairs, and non-operating depreciation while deducting standard franchisor royalties (5%-7%) and brand marketing fees (1.5%-3%).',
      },
    ],
  },
  'due-diligence-playbook': {
    title: 'Institutional Franchise Buyer Due Diligence Playbook',
    category: 'Buyer Guide',
    filename: 'ResaleHub-Buyer-Due-Diligence-Playbook.pdf',
    summary:
      'A structured 45-point audit framework for validating point-of-sale revenue logs, vendor rebates, payroll compliance, lease transfer options, and Franchise Disclosure Document Item 19 benchmarks.',
    sections: [
      {
        heading: '1. Financial & Tax Reconciliation',
        body: 'Cross-verify Form 1120-S or Form 1065 tax returns against monthly POS settlement reports and bank merchant deposits over the trailing 36 months to eliminate unreported cash variances.',
      },
      {
        heading: '2. Commercial Lease & Assignment Inspection',
        body: 'Confirm remaining base term plus renewal options (at least 10 years combined recommended for SBA 7(a) financing), NNN CAM escalations, and landlord consent timelines prior to closing.',
      },
      {
        heading: '3. Franchisor Transfer Compliance',
        body: 'Review active Property Improvement Plan (PIP) obligations, equipment remodel timelines, transfer training tuition, and transfer fee splits before executing definitive purchase agreements.',
      },
    ],
  },
  'sba-financing-guide': {
    title: 'SBA 7(a) & 504 Franchise Acquisition Financing Guide',
    category: 'Lending & Capital',
    filename: 'ResaleHub-SBA-Financing-Guide.pdf',
    summary:
      'Underwriting standards, equity injection requirements, and Debt Service Coverage Ratio (DSCR) formulas used by Preferred SBA Lenders funding franchise resales.',
    sections: [
      {
        heading: '1. Typical Capital Stack (80/10/10 & 90/10)',
        body: 'Experienced multi-unit or industry buyers commonly fund 80%-90% via 10-year amortized SBA 7(a) debt paired with 10% verified liquid cash equity and optional seller standby notes.',
      },
      {
        heading: '2. DSCR & Cash Flow Cushion',
        body: 'Lenders require minimum 1.25x global Debt Service Coverage Ratio after owner replacement salary, franchise royalties, and working capital reserves.',
      },
      {
        heading: '3. Brand Registry Expediting',
        body: 'Units registered on the SBA Franchise Directory qualify for streamlined underwriting without full corporate addendum negotiations.',
      },
    ],
  },
  'seller-exit-strategy': {
    title: 'The Confidential Seller Exit Strategy & Tax Optimization',
    category: 'Seller Advisory',
    filename: 'ResaleHub-Confidential-Seller-Exit-Guide.pdf',
    summary:
      'Protecting employee retention, customer goodwill, commercial leases, and net after-tax proceeds during an operating franchise divestiture.',
    sections: [
      {
        heading: '1. Blind Marketing & NDA Enforcement',
        body: 'Never publish brand names, unit numbers, or exact street addresses before executing IP-stamped NDAs and verifying buyer liquidity exceeding 30% of asking price.',
      },
      {
        heading: '2. IRS Form 8594 Purchase Price Allocation',
        body: 'Negotiate IRS Section 1060 asset allocations among FF&E, leasehold improvements, training covenants, and goodwill well ahead of Purchase and Sale Agreement execution.',
      },
      {
        heading: '3. Transition & Closing Mechanics',
        body: 'Plan a 2-to-4 week operational handoff synchronized with franchisor transfer approval, POS merchant cutover, and landlord lease assignment release.',
      },
    ],
  },
};

export const downloadResourceGuide = (req, res) => {
  const { guideId } = req.params;
  if (typeof guideId !== 'string' || !Object.hasOwn(GUIDES, guideId)) {
    return res.status(404).json({
      success: false,
      message: 'Requested research guide was not found.',
    });
  }
  const guide = GUIDES[guideId];

  try {
    const doc = new PDFDocument({ margin: 45, size: 'A4' });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=${guide.filename}`);
    doc.pipe(res);

    doc
      .fillColor('#064e3b')
      .fontSize(16)
      .font('Helvetica-Bold')
      .text('RESALEHUB', 45, 45)
      .fontSize(9)
      .fillColor('#059669')
      .text(`FRANCHISE M&A RESEARCH CENTER • ${guide.category.toUpperCase()}`, 45, 65);

    doc.moveTo(45, 80).lineTo(550, 80).strokeColor('#e2e8f0').stroke();

    doc
      .moveDown(1.5)
      .fillColor('#0f172a')
      .fontSize(15)
      .font('Helvetica-Bold')
      .text(guide.title)
      .moveDown(0.5)
      .fontSize(9.5)
      .font('Helvetica')
      .fillColor('#475569')
      .text(guide.summary)
      .moveDown(1.2);

    for (const section of guide.sections) {
      doc
        .font('Helvetica-Bold')
        .fontSize(11)
        .fillColor('#0f172a')
        .text(section.heading)
        .moveDown(0.25)
        .font('Helvetica')
        .fontSize(9.5)
        .fillColor('#334155')
        .text(section.body)
        .moveDown(1);
    }

    doc
      .moveDown(1)
      .fontSize(8)
      .fillColor('#64748b')
      .text(
        `Generated by ResaleHub Institutional Advisory Desk • ${new Date().toUTCString()} • Confidential Research Material`
      );

    doc.end();
  } catch (err) {
    console.error('Error generating resource PDF:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to generate resource PDF.',
    });
  }
};
