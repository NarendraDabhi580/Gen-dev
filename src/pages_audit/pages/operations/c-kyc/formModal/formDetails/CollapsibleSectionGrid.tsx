// import React from "react";
// import { Grid, Typography, IconButton, Collapse, Box } from "@mui/material";
// import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
// import ExpandLessIcon from "@mui/icons-material/ExpandLess";
// import { FormWrapper, MetaDataType } from "@acuteinfo/common-base";

// interface KycSectionProps {
//   title: string;
//   subtitle?: string;
//   isExpanded: boolean;
//   onToggle: () => void;
//   formRef: React.Ref<any>;
//   onSubmitHandler: any;
//   initialValues: Record<string, any>;
//   displayMode: string;
//   metaData: MetaDataType;
//   formState: Record<string, any>;
//   onFormButtonClickHandel?: (fieldID: string, dependentFields: any) => void;
//   bgColor?: string;
//   formKey: any
// }

// const KycSection: React.FC<KycSectionProps> = ({
//   title,
//   subtitle,
//   isExpanded,
//   onToggle,
//   formRef,
//   onSubmitHandler,
//   initialValues,
//   displayMode,
//   metaData,
//   formState,
//   onFormButtonClickHandel,
//   bgColor = "var(--theme-color2)",
//   formKey
// }) => {
//   return (
//     <Grid
//       sx={{
//         backgroundColor: bgColor,
//         padding: (theme) => theme.spacing(1),
//         border: "1px solid rgba(0,0,0,0.12)",
//         borderRadius: "20px",
//       }}
//       container
//       item
//       xs={12}
//       direction={"column"}
//     >
//       <Grid
//         container
//         item
//         sx={{ alignItems: "center", justifyContent: "space-between" }}
//       >
//         <Box sx={{ pl: 2 }}>
//           <Typography sx={{ color: "var(--theme-color3)" }} variant="h6">
//             {title}
//           </Typography>
//           {subtitle && (
//             <Typography
//               sx={{
//                 fontSize: "1.0rem",
//                 color: "var(--red-tab-error)",
//                 fontWeight: "bold",
//               }}
//             >
//               {subtitle}
//             </Typography>
//           )}
//         </Box>
//         <IconButton onClick={onToggle}>
//           {!isExpanded ? <ExpandMoreIcon /> : <ExpandLessIcon />}
//         </IconButton>
//       </Grid>

//       <Collapse in={isExpanded}>
//         <Grid item xs={12}>
//           <FormWrapper
//             ref={formRef}
//             onSubmitHandler={onSubmitHandler}
//             initialValues={initialValues}
//             displayMode={displayMode}
//             key={formKey}
//             metaData={metaData}
//             formStyle={{}}
//             hideHeader={true}
//             formState={formState}
//             onFormButtonClickHandel={onFormButtonClickHandel}
//           />
//         </Grid>
//       </Collapse>
//     </Grid>
//   );
// };

// export default KycSection;

import React from "react";
import { Grid, Typography, IconButton, Collapse, Box } from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";

interface CollapsibleSectionGridProps {
  title: string;
  subtitle?: string;
  isExpanded: boolean;
  onToggle: () => void;
  bgColor?: string;
  children: React.ReactNode;
}

const CollapsibleSectionGrid: React.FC<CollapsibleSectionGridProps> = ({
  title,
  subtitle,
  isExpanded,
  onToggle,
  bgColor = "var(--theme-color2)",
  children,
}) => {
  return (
    <Grid
      sx={{
        backgroundColor: bgColor,
        padding: (theme) => theme.spacing(1),
        border: "1px solid rgba(0,0,0,0.12)",
        borderRadius: "20px",
      }}
      container
      item
      xs={12}
      direction="column"
    >
      <Grid
        container
        item
        sx={{ alignItems: "center", justifyContent: "space-between" }}
      >
        <Box sx={{ pl: 2 }}>
          <Typography sx={{ color: "var(--theme-color3)" }} variant="h6">
            {title}
          </Typography>
          {subtitle && (
            <Typography
              sx={{
                fontSize: "1.0rem",
                color: "var(--red-tab-error)",
                fontWeight: "bold",
              }}
            >
              {subtitle}
            </Typography>
          )}
        </Box>
        <IconButton onClick={onToggle}>
          {!isExpanded ? <ExpandMoreIcon /> : <ExpandLessIcon />}
        </IconButton>
      </Grid>

      <Collapse in={isExpanded}>
        <Grid item xs={12}>
          {children}
        </Grid>
      </Collapse>
    </Grid>
  );
};

export default CollapsibleSectionGrid;
