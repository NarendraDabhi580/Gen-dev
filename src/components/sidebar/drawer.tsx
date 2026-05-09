// import React from "react";
// import { NavigateFunction } from "react-router-dom";
// import clsx from "clsx";
// import { useStyles } from "./style";
// import { Drawer, IconButton, Box } from "@mui/material";
// import { SideBar } from "./sideBar";
// import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
// import ChevronRightIcon from "@mui/icons-material/ChevronRight";

// interface SidebarWrapperProps {
//   authState: any;
//   navigate: NavigateFunction;
//   handleDrawerOpen: Function;
//   handleDrawerClose: Function; // Changed to required to match toggle logic
//   open: boolean;
//   rootUrl: string;
//   dashboardUrl?: string;
//   handleListItemClick?: (flag: string) => void;
//   hideUpperSpace?: boolean;
//   handleClickAction?: Function;
//   // Added menuIconConfig to match AppbarWrapper props
//   menuIconConfig?: {
//     OpenIconComponent?: React.ReactNode;
//     CloseIconComponent?: React.ReactNode;
//   };
// }

// export const SidebarWrapper: React.FC<SidebarWrapperProps> = (props) => {
//   const classes = useStyles({});

//   // Destructure config for easier use, matching AppbarWrapper logic
//   const {
//     OpenIconComponent,
//     CloseIconComponent
//   } = props.menuIconConfig || {};

//   return (
//     <Drawer
//       variant="permanent"
//       sx={{
//         height: "100dvh",
//       }}
//       classes={{
//         paper: clsx(
//           classes.drawerPaper,
//           !props.open && classes.drawerPaperClose
//         ),
//       }}
//       open={props.open}
//     >
//       <Box
//         sx={{
//     display: "flex",
//     position: "absolute",
//     top: 75,
//     left: "7px",
//     backgroundColor: "#ffffff",
//     alignItems: "center",
//     justifyContent: "flex-end",
//     minHeight: "49px",
//     zIndex: 50,
//     borderRadius: "8px",
//     marginTop: 0,
//     marginLeft: 0,
//     transition: "all 0.3s ease",

// ...(props.open && {
//   left: "172px",
// }),

//     "@media (max-width:600px)": {
//       left: "9px",
//     },
//   }}
//       >

//         {props.open ? (
//           <IconButton
//             disableRipple
//             onClick={() => props.handleDrawerClose()}
//           >
//             {OpenIconComponent ? (
//               OpenIconComponent
//             ) : (
//               <ChevronLeftIcon fontSize="large" />
//             )}
//           </IconButton>
//         ) : (
//           <IconButton
//             disableRipple
//             aria-label="open drawer"
//             onClick={() => props.handleDrawerOpen()}
//           >
//             {CloseIconComponent ? (
//               CloseIconComponent
//             ) : (
//               <ChevronRightIcon fontSize="large" />
//             )}
//           </IconButton>
//         )}
//       </Box>

//       {!props.hideUpperSpace ? (
//         <div className={classes.toolbarIcon}></div>
//       ) : null}
//       <SideBar {...props} />
//     </Drawer>
//   );
// };

// import React, { useState } from "react";
// import { NavigateFunction } from "react-router-dom";
// import clsx from "clsx";
// import { useStyles } from "./style";
// import { Drawer, IconButton, Box } from "@mui/material";
// import { SideBar } from "./sideBar";
// import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
// import ChevronRightIcon from "@mui/icons-material/ChevronRight";

// interface SidebarWrapperProps {
//   authState: any;
//   navigate: NavigateFunction;
//   handleDrawerOpen: Function;
//   handleDrawerClose: Function;
//   open: boolean;
//   rootUrl: string;
//   dashboardUrl?: string;
//   handleListItemClick?: (flag: string) => void;
//   hideUpperSpace?: boolean;
//   handleClickAction?: Function;
//   menuIconConfig?: {
//     OpenIconComponent?: React.ReactNode;
//     CloseIconComponent?: React.ReactNode;
//   };
// }

// export const SidebarWrapper: React.FC<SidebarWrapperProps> = (props) => {
//   const classes = useStyles({});
//  const [isLocked, setIsLocked] = useState(false);

//   const { OpenIconComponent, CloseIconComponent } = props.menuIconConfig || {};

//   const drawerWidth = 240;
//   const closedWidth = 70;

//   // 2. Conditional hover handlers
//   const handleMouseEnter = () => {
//     if (!isLocked) props.handleDrawerOpen();
//   };

//   const handleMouseLeave = () => {
//     if (!isLocked) props.handleDrawerClose();
//   };

//   const toggleLock = () => {
//     setIsLocked(!isLocked);
//   };
//   // const {
//   //   OpenIconComponent,
//   //   CloseIconComponent,
//   // } = props.menuIconConfig || {};

//   return (
//     <>
//       {/* Sidebar Drawer */}
//       <Drawer
//         variant="permanent"
//         sx={{
//           height: "100dvh",
//         }}
//         onMouseEnter={handleMouseEnter}
//         onMouseLeave={handleMouseLeave}
//         classes={{
//           paper: clsx(
//             classes.drawerPaper,
//             !props.open && classes.drawerPaperClose
//           ),
//         }}
//         open={props.open}
//       >
//         {!props.hideUpperSpace ? (
//           <div className={classes.toolbarIcon}></div>
//         ) : null}

//         <SideBar {...props} />
//       </Drawer>

//       {/* Floating Toggle Button */}
//       <Box
//         sx={{
//           display: "flex",
//           position: "fixed",
//           top: props.open? "362px": "350px",
//           left: props.open ? "215px" : "51px",
//           alignItems: "center",
//           justifyContent: "center",
//           // minHeight: "49px",
//           // minWidth: "49px",
//           zIndex: 1102,
//           borderRadius: "100px",
//           // boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
//           //   transform: "translateX(2px)",
//           //   boxShadow: "0 12px 28px rgba(0,0,0,0.18)",
//           //   backgroundColor: "#f8fafc",
//           // },
//         }}
//       >
//         {props.open ? (
//           <IconButton
//             disableRipple
//             onClick={() => props.handleDrawerClose()}
//             sx={{
//               color: "#0f172a",
//               // background : "transparent",
//               padding:"0px !important" ,
//               "&:hover": {
//                 backgroundColor: " var(--theme-color3)",
//                           boxShadow: "rgba(0, 0, 0, 0.09) 0px 2px 1px, rgba(0, 0, 0, 0.09) 0px 4px 2px, rgba(0, 0, 0, 0.09) 0px 8px 4px, rgba(0, 0, 0, 0.09) 0px 16px 8px, rgba(0, 0, 0, 0.09) 0px 32px 16px",

//               },
//             }}
//           >
//             {OpenIconComponent ? (
//               OpenIconComponent
//             ) : (
//               <ChevronLeftIcon sx={{"&:hover": {color:"var(--theme-color2)"}}}  fontSize="medium" />
//             )}
//           </IconButton>
//         ) : (
//           <IconButton
//             disableRipple
//             onClick={() => props.handleDrawerOpen()}
//             sx={{
//               color: "#0f172a",
//               // background : "transparent",
//               padding:"0px !important",
//               "&:hover": {
//                 backgroundColor: "var(--theme-color3)",
//                           boxShadow: "rgba(0, 0, 0, 0.09) 0px 2px 1px, rgba(0, 0, 0, 0.09) 0px 4px 2px, rgba(0, 0, 0, 0.09) 0px 8px 4px, rgba(0, 0, 0, 0.09) 0px 16px 8px, rgba(0, 0, 0, 0.09) 0px 32px 16px",

//               },
//             }}
//           >
//             {CloseIconComponent ? (
//               CloseIconComponent
//             ) : (
//               <ChevronRightIcon sx={{"&:hover": {color:"var(--theme-color2)"}}}  fontSize="medium"  />
//             )}
//           </IconButton>
//         )}
//       </Box>
//     </>
//   );
// };

import React, { useEffect, useMemo, useState } from "react";
import { NavigateFunction } from "react-router-dom";
import { Drawer, IconButton, Box, Tooltip } from "@mui/material";
import { SideBar } from "./sideBar";
// import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
// import ChevronRightIcon from "@mui/icons-material/ChevronRight";
// import PushPinIcon from "@mui/icons-material/PushPin";
// import PushPinOutlinedIcon from "@mui/icons-material/PushPinOutlined";
import ExitToAppTwoToneIcon from "@mui/icons-material/ExitToAppTwoTone";

interface SidebarWrapperProps {
  authState: any;
  navigate: NavigateFunction;
  handleDrawerOpen: Function;
  handleDrawerClose: Function;
  open: boolean;
  rootUrl: string;
  dashboardUrl?: string;
  handleListItemClick?: (flag: string) => void;
  hideUpperSpace?: boolean;
  handleClickAction?: Function;
  menuIconConfig?: {
    OpenIconComponent?: React.ReactNode;
    CloseIconComponent?: React.ReactNode;
  };
}

export const SidebarWrapper: React.FC<SidebarWrapperProps> = (props) => {
  const [isLocked, setIsLocked] = useState(false);

  // Widths for consistent calculations
  const drawerWidth = 240;
  const closedWidth = 70;
  const isExpanded = useMemo(() => props.open, [props.open]);

  useEffect(() => {
    if (!props.open) {
      setIsLocked(false);
    }
  }, [props.open]);

  const handleMouseEnter = () => {
    if (!isLocked) {
      props.handleDrawerOpen();
    }
  };

  const handleMouseLeave = () => {
    if (!isLocked) {
      props.handleDrawerClose();
    }
  };

  const toggleLock = () => {
    const nextLocked = !isLocked;
    setIsLocked(nextLocked);

    if (nextLocked) {
      props.handleDrawerOpen();
      return;
    }

    props.handleDrawerClose();
  };

  // return (
  //   <>
  //     {/* Sidebar Drawer */}
  //     <Drawer
  //       variant="permanent"
  //       sx={{
  //         height: "100dvh",
  //         // Smooth transition for the drawer width
  //         "& .MuiDrawer-paper": {
  //           transition: "width 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
  //           overflowX: "hidden",
  //           marginTop:"73px"
  //         },
  //       }}
  //       onMouseEnter={handleMouseEnter}
  //       onMouseLeave={handleMouseLeave}
  //       classes={{
  //         paper: clsx(
  //           classes.drawerPaper,
  //           !props.open && classes.drawerPaperClose
  //         ),
  //       }}
  //       open={props.open}
  //     >
  //       <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
  //         <SideBar {...props} />
  //         {!props.hideUpperSpace ? (
  //           <div className={classes.toolbarIcon} style={{ display: 'flex', justifyContent: 'flex-end', padding: '4px' }}>
  //              {/* LOCK BUTTON: Only shows when sidebar is open */}
  //              {/* {props.open && ( */}
  //               <Tooltip title={isLocked ? "Unlock Sidebar" : "Lock Sidebar"}>
  //                 {/* <IconButton onClick={toggleLock} size="small">
  //                   {isLocked ? (
  //                     <PushPinIcon sx={{ color: "" }} fontSize="small" /> //"var(--theme-color3)"
  //                   ) : (
  //                     <PushPinOutlinedIcon sx={{ color: "var(--theme-color3)" }} fontSize="small" />
  //                   )}
  //                 </IconButton> */}
  //                 <IconButton
  //         onClick={toggleLock}
  //         sx={{
  //           color: "black",
  //           transform: isLocked ? "rotate(0deg)" : "rotate(180deg)",
  //           transition: "transform 0.3s ease" ,
  //           marginTop: props.open ? "114px" : "16px",
  //           marginRight: props.open ? "opx" : "15px",
  //         }}
  //       >
  //         {/* This icon flips based on the lock/open state */}
  //         <LogoutIcon fontSize="medium" />
  //       </IconButton>
  //               </Tooltip>
  //             {/* )} */}
  //           </div>
  //         ) : null}

  //         {/* <SideBar {...props} /> */}
  //       </Box>
  //     </Drawer>

  //     {/* Floating Toggle Button */}
  //     {/* <Box
  //       sx={{
  //         display: "flex",
  //         position: "fixed",
  //         top: props.open ? "362px" : "350px",
  //         left: props.open ? "215px" : "51px",
  //         alignItems: "center",
  //         justifyContent: "center",
  //         zIndex: 1102,
  //         borderRadius: "100px",
  //         transition: "left 0.3s cubic-bezier(0.4, 0, 0.2, 1), top 0.3s ease",
  //       }}
  //     >
  //       {props.open ? (
  //         <IconButton
  //           disableRipple
  //           onClick={() => {
  //             setIsLocked(false); // Disable lock if manually closed
  //             props.handleDrawerClose();
  //           }}
  //           sx={{
  //             color: "#0f172a",
  //             backgroundColor: "white", // Added background to make it visible
  //             border: "1px solid #e2e8f0",
  //             padding: "0px !important",
  //             "&:hover": {
  //               backgroundColor: " var(--theme-color3)",
  //               boxShadow: "rgba(0, 0, 0, 0.09) 0px 2px 1px, rgba(0, 0, 0, 0.09) 0px 4px 2px, rgba(0, 0, 0, 0.09) 0px 8px 4px, rgba(0, 0, 0, 0.09) 0px 16px 8px, rgba(0, 0, 0, 0.09) 0px 32px 16px",
  //             },
  //           }}
  //         >
  //           {OpenIconComponent ? (
  //             OpenIconComponent
  //           ) : (
  //             <ChevronLeftIcon sx={{ "&:hover": { color: "var(--theme-color2)" } }} fontSize="medium" />
  //           )}
  //         </IconButton>
  //       ) : (
  //         <IconButton
  //           disableRipple
  //           onClick={() => props.handleDrawerOpen()}
  //           sx={{
  //             color: "#0f172a",
  //             backgroundColor: "white",
  //             border: "1px solid #e2e8f0",
  //             padding: "0px !important",
  //             "&:hover": {
  //               backgroundColor: "var(--theme-color3)",
  //               boxShadow: "rgba(0, 0, 0, 0.09) 0px 2px 1px, rgba(0, 0, 0, 0.09) 0px 4px 2px, rgba(0, 0, 0, 0.09) 0px 8px 4px, rgba(0, 0, 0, 0.09) 0px 16px 8px, rgba(0, 0, 0, 0.09) 0px 32px 16px",
  //             },
  //           }}
  //         >
  //           {CloseIconComponent ? (
  //             CloseIconComponent
  //           ) : (
  //             <ChevronRightIcon sx={{ "&:hover": { color: "var(--theme-color2)" } }} fontSize="medium" />
  //           )}
  //         </IconButton>
  //       )}
  //     </Box> */}
  //   </>
  // );
  return (
    <Drawer
      variant="permanent"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      sx={{
        width: isExpanded ? drawerWidth : closedWidth,
        flexShrink: 0,
        whiteSpace: "nowrap",
        boxSizing: "border-box",
        // This ensures the content pushes aside just like your old functionality
        transition: "width 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        "& .MuiDrawer-paper": {
          width: isExpanded ? drawerWidth : closedWidth,
          transition: "width 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
          overflowX: "hidden",
          marginTop: "73px",
          height: "calc(100% - 73px)",
          display: "flex",
          flexDirection: "column",
          backgroundColor: "#fff",
          borderRight: "1px solid rgba(0, 0, 0, 0.12)",
        },
      }}
      open={isExpanded}
    >
      <Box sx={{ flexGrow: 1, overflowY: "auto", overflowX: "hidden" }}>
        <SideBar {...props} open={isExpanded} />
      </Box>
      {!props.hideUpperSpace && (
        <Box
          sx={{
            minHeight: "48px",
            display: "flex",
            alignItems: "center",
            justifyContent: isExpanded ? "flex-end" : "center",
            padding: "4px 12px",
            background: "rgba(0, 0, 0, 0.03)",
            borderTop: "1px solid rgba(0, 0, 0, 0.08)",
          }}
        >
          <Tooltip
            title={isLocked ? "Unlock Sidebar" : "Lock Sidebar"}
            placement="right"
          >
            <IconButton
              onClick={toggleLock}
              size="medium"
              sx={{
                color: "rgba(0, 0, 0, 0.54)",
                transform: isExpanded
                  ? "rotate(0deg) scaleX(-1)"
                  : "rotate(180deg) scaleX(-1)",
                transition: "transform 0.3s ease",
                "&:hover": {
                  backgroundColor: "rgba(0, 0, 0, 0.04)",
                },
              }}
            >
              <ExitToAppTwoToneIcon />
            </IconButton>
          </Tooltip>
        </Box>
      )}
    </Drawer>
  );
};
