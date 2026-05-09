import Draggable from "react-draggable";
import {
  Card,
  CardContent,
  Grid,
  Typography,
  IconButton,
  FormLabel,
  TextField,
} from "@mui/material";
import HighlightOffIcon from "@mui/icons-material/HighlightOff";
import { makeStyles } from "@mui/styles";
import { useTranslation } from "react-i18next";

const useStyles: any = makeStyles((theme: any) => ({
  modalOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    zIndex: 999,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    pointerEvents: "none",
  },

  modalContent: {
    pointerEvents: "auto",
  },

  cardWidth: {
    width: "575px", // ✅ Required width
  },

  header: {
    background: "var(--theme-color5)",
    color: "var(--theme-color2)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0px 10px",
    marginBottom: "12px",
  },

  label: {
    fontWeight: 600,
    fontSize: "14px",
    marginRight: "8px",
    minWidth: "70px",
  },

  input: {
    fontWeight: 500,
  },
}));

export const CardPrinting = ({ cardData, setIsData }) => {
  const classes = useStyles();
  const { t } = useTranslation();

  return (
    <div className={classes.modalOverlay}>
      <Draggable
        handle="#draggable-modal-title"
        cancel={'[class*="Mui-disabled"], input, textarea, select, button'}
      >
        <div className={classes.modalContent}>
          <div id="draggable-modal-title">
            <Card className={classes.cardWidth} elevation={3}>
              <CardContent>
                {/* Header */}
                <Grid container className={classes.header}>
                  <Typography variant="h6">{t("CardPrinting")}</Typography>
                  <IconButton
                    sx={{ color: "var(--theme-color2)" }}
                    onClick={() =>
                      setIsData((old) => ({ ...old, isOpenCard: false }))
                    }
                  >
                    <HighlightOffIcon />
                  </IconButton>
                </Grid>

                <Grid
                  container
                  spacing={2}
                  sx={{
                    "& .MuiGrid-item": {
                      paddingTop: "6px !important",
                      alignItems: "flex-end",
                      textAlign: "right",
                    },
                  }}
                  alignItems="center"
                >
                  {/* Surname */}
                  <Grid item xs={2.5}>
                    <FormLabel className={classes.label}>
                      {t("Surname")} :
                    </FormLabel>
                  </Grid>
                  <Grid item xs={9.5}>
                    <TextField
                      disabled
                      fullWidth
                      value={cardData?.SUR_NAME ?? ""}
                      InputProps={{ classes: { input: classes.input } }}
                    />
                  </Grid>

                  {/* First Name */}
                  <Grid item xs={2.5}>
                    <FormLabel className={classes.label}>
                      {t("FirstName")} :
                    </FormLabel>
                  </Grid>
                  <Grid item xs={9.5}>
                    <TextField
                      disabled
                      fullWidth
                      value={cardData?.FIRST_NAME ?? ""}
                      InputProps={{ classes: { input: classes.input } }}
                    />
                  </Grid>

                  {/* Last Name */}
                  <Grid item xs={2.5}>
                    <FormLabel className={classes.label}>
                      {t("LastName")} :
                    </FormLabel>
                  </Grid>
                  <Grid item xs={9.5}>
                    <TextField
                      disabled
                      fullWidth
                      value={cardData?.MIDDLE_NAME ?? ""}
                      InputProps={{ classes: { input: classes.input } }}
                    />
                  </Grid>

                  {/* Address 1 */}
                  <Grid item xs={2.5}>
                    <FormLabel className={classes.label}>
                      {t("Add1")} :
                    </FormLabel>
                  </Grid>
                  <Grid item xs={9.5}>
                    <TextField
                      disabled
                      fullWidth
                      value={cardData?.ADDRESS1 ?? ""}
                      InputProps={{ classes: { input: classes.input } }}
                    />
                  </Grid>

                  {/* Address 2 */}
                  <Grid item xs={2.5}>
                    <FormLabel className={classes.label}>
                      {t("Add2")} :
                    </FormLabel>
                  </Grid>
                  <Grid item xs={9.5}>
                    <TextField
                      disabled
                      fullWidth
                      value={cardData?.ADDRESS2 ?? ""}
                      InputProps={{ classes: { input: classes.input } }}
                    />
                  </Grid>

                  {/* Address 3 + Pincode */}
                  <Grid item xs={2.5}>
                    <FormLabel className={classes.label}>
                      {t("Add3")} :
                    </FormLabel>
                  </Grid>

                  <Grid item xs={5}>
                    <TextField
                      disabled
                      fullWidth
                      value={cardData?.ADDRESS3 ?? ""}
                      InputProps={{ classes: { input: classes.input } }}
                    />
                  </Grid>

                  <Grid item xs={1.8}>
                    <FormLabel className={classes.label}>
                      {t("Pincode")}
                    </FormLabel>
                  </Grid>

                  <Grid item xs={2.6}>
                    <TextField
                      disabled
                      fullWidth
                      value={cardData?.PINCODE ?? ""}
                      InputProps={{ classes: { input: classes.input } }}
                    />
                  </Grid>

                  {/* City + State */}
                  <Grid item xs={2.5}>
                    <FormLabel className={classes.label}>
                      {t("City")} :
                    </FormLabel>
                  </Grid>

                  <Grid item xs={4}>
                    <TextField
                      disabled
                      fullWidth
                      value={cardData?.CITY ?? ""}
                      InputProps={{ classes: { input: classes.input } }}
                    />
                  </Grid>

                  <Grid item xs={1.5}>
                    <FormLabel className={classes.label}>
                      {t("State")} :
                    </FormLabel>
                  </Grid>

                  <Grid item xs={4}>
                    <TextField
                      disabled
                      fullWidth
                      value={cardData?.STATE ?? ""}
                      InputProps={{ classes: { input: classes.input } }}
                    />
                  </Grid>

                  {/* Branch */}
                  <Grid item xs={2.5}>
                    <FormLabel className={classes.label}>
                      {t("Branch")} :
                    </FormLabel>
                  </Grid>

                  <Grid item xs={9.5}>
                    <TextField
                      disabled
                      fullWidth
                      value={cardData?.BRANCH_NAME ?? ""}
                      InputProps={{ classes: { input: classes.input } }}
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </div>
        </div>
      </Draggable>
    </div>
  );
};
