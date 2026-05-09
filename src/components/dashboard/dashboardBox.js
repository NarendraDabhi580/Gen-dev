import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Grid,
  Typography,
  Tooltip,
  Divider,
} from "@mui/material";
import { GradientButton } from "@acuteinfo/common-base";

import { useContext, useState } from "react";
import { useQuery } from "react-query";
import * as API from "./api";
import "./style.css";
import { AuthContext } from "pages_audit/auth";
import * as SvgIcon from "assets/icons/svgIcons";

export const DashboardBox = ({ title = "", body = "", icon, apiName = "" }) => {
  const SvgIcons = SvgIcon?.[icon] || null;
  const [showMore, setShowMore] = useState(false);
  const { authState } = useContext(AuthContext);
  let reqID = Math.floor(new Date().getTime() / 300000);
  const result = useQuery(["getDynamicBoxData", apiName, reqID], () =>
    API.getDynamicBoxData(apiName, {
      COMP_CD: authState?.companyID ?? "",
      BRANCH_CD: authState?.user?.branchCode ?? "",
      USER_ID: authState?.user?.id ?? "",
      WORKING_DT: authState?.workingDate,
    })
  );

  const showErrorData = () => {
    setShowMore(true);
  };
  return (
    <>
      <Card
        sx={{
          borderRadius: "15px",
          border: "0.5px solid #EBEDEE",
          boxShadow:
            "rgba(50, 50, 93, 0.25) 0px 6px 12px -2px, rgba(0, 0, 0, 0.3) 0px 3px 7px -3px",
        }}
      >
        <CardContent style={{ height: "80px", padding: "10px", margin: "5px" }}>
          <Grid
            container
            sx={{
              display: "flex",
              flexDirection: "row",
            }}
          >
            <Grid item style={{ flexGrow: 1 }}>
              <Typography
                style={{
                  color: "var(--theme-color3)",
                  fontSize: "23px",
                  fontWeight: "500",
                  letterSpacing: "0.01em",
                  marginBottom: "0px",
                }}
              >{`${result?.data?.[0]?.BOX_BODY ?? body}`}</Typography>
              <Divider
                style={{ borderColor: "var(--theme-color3)", width: "21vh" }}
              />
              <Typography
                variant="h3"
                style={{
                  color: "#949597",
                  fontSize: "13px",
                  fontWeight: "500",
                  marginTop: "5px",
                }}
              >
                {`${title}`}
              </Typography>
            </Grid>
            <Grid
              item
              sx={{
                alignSelf: "center",
              }}
            >
              <SvgIcons height={37} width={37} />
              <div
                style={{
                  flex: "auto",
                  textAlign: "right",
                  marginTop: "10px",
                }}
              >
                {result.isError || result.isLoading || result.isFetching ? (
                  <>
                    {result.isError ? (
                      <>
                        <Tooltip title={"Error"}>
                          <span>
                            <FontAwesomeIcon
                              icon={["fas", "circle-exclamation"]}
                              color={"red"}
                              style={{ cursor: "pointer" }}
                              onClick={showErrorData}
                            />
                          </span>
                        </Tooltip>
                        <Tooltip title={"Refetch"}>
                          <span>
                            <FontAwesomeIcon
                              icon={["fas", "rotate-right"]}
                              color={"var(--theme-color1)"}
                              style={{ cursor: "pointer", marginLeft: "3px" }}
                              onClick={() => {
                                result.refetch();
                              }}
                            />
                          </span>
                        </Tooltip>
                      </>
                    ) : (
                      <Tooltip title={"Feching..."}>
                        <span>
                          <FontAwesomeIcon
                            icon={["fas", "spinner"]}
                            className={"rotating"}
                          />
                        </span>
                      </Tooltip>
                    )}
                  </>
                ) : (
                  <Tooltip title={"Refresh"}>
                    <span>
                      <FontAwesomeIcon
                        icon={["fas", "rotate-right"]}
                        color={"var(--theme-color1)"}
                        style={{ cursor: "pointer" }}
                        onClick={() => {
                          result.refetch();
                        }}
                      />
                    </span>
                  </Tooltip>
                )}
              </div>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {result.isError ? (
        <Dialog
          open={showMore}
          fullWidth={false}
          onKeyUp={(event) => {
            if (event.key === "Escape") {
              setShowMore(false);
            }
          }}
        >
          <DialogTitle>Error Details</DialogTitle>
          <DialogContent>
            <DialogContentText>
              {result.error?.error_msg ?? "Error"}
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <GradientButton onClick={() => setShowMore(false)}>
              OK
            </GradientButton>
          </DialogActions>
        </Dialog>
      ) : null}
    </>
  );
};
