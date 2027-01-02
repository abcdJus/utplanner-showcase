![UTPlanner | Term-by-term course planning](assets/utplanner.svg)

[한국어](README.md) · **English** · [Portfolio](https://minseupkimportfolio.netlify.app/#project-utplanner) · [Tests](https://github.com/abcdJus/utplanner-showcase/actions/workflows/ci.yml)

# UTPlanner

A course may run in winter and still be out of reach if a required lab comes too late. UTPlanner helps University of Toronto students compare term-by-term plans across campuses while accounting for completed courses, course offerings and credit limits.

**[Plan with four fictional courses](https://minseupkimportfolio.netlify.app/demos/utplanner/?lang=en)**

For offline use, download [the standalone HTML file](demo/index.html) and open it in a browser. Use the language switch to select English.

## Can you take Color studio in winter?

You completed **Light basics** in fall. To take **Color studio**, you need **Lens lab** in the same term or earlier. Each course is worth 0.5 credit and the limit is 1.0 credit per term.

| Change | Winter | Summer | Result |
| --- | --- | --- | --- |
| Initial plan | Color studio, Sound walk | Lens lab | The lab comes one term too late. |
| Move Lens lab to winter | Color studio, Lens lab, Sound walk | None | Winter now has 1.5 credits, over the limit. |
| Move Sound walk to summer | Color studio, Lens lab | Sound walk | All four checks pass. |

Choose **Next plan** to compare alternatives with Color studio in summer. **Apply plan** changes the proposed courses while keeping the completed fall course in place.

## Design decisions in the app

| Planning problem | How UTPlanner handles it |
| --- | --- |
| Generating a new plan could move completed courses. | Keep each completion in its original term and count its credits once. Search only for placements of the remaining courses. |
| A future offering may be uncertain. | Distinguish published offerings from projections. When students opt into projections, keep the estimates visible in the results. |
| A replacement course from another campus may need approval. | If a student selects a directly listed equivalent, show a conditional plan and flag it for department confirmation. |
| Many plans may differ only in later terms. | Remove infeasible choices during the search. When comparing the full planning period, show distinct first terms first and explore later variations on request. |

React and TypeScript power the editor and scheduling logic. Netlify Functions handle course offering lookups. Students can keep plans in their browser or export them as JSON. Registration and official degree audits remain with the university.

## Verification and scope

- **App** · All 132 selected Vitest checks passed locally. They covered conditional prerequisites, placement rules, plan search, semester handling and year-by-year planning. This result excludes live university integrations.
- **Standalone demo** · With one completion fixed, the three remaining courses have 27 possible assignments over three terms. An offline browser check covered all 27. Four satisfy the prerequisite, corequisite, availability and credit rules in this fictional example.

This repository contains documentation, an illustration and a purpose-built HTML example. It excludes the original app source, university course catalogues, academic records and saved student plans.
