import { Grid, Typography } from "@mui/material";

const SimpleType = ({ data }) => {
  return (
    <Grid container spacing={0} sx={{ marginBottom: "10px" }}>
      {data?.DETAILS?.map((item, index) => (
        <Grid
          item
          xs={12}
          sm={6}
          md={6}
          lg={6}
          xl={6}
          key={`${item.LABEL}-${index}`}
          sx={{
            borderBottom: "1px solid var(--theme-color4)",
            padding: { xs: "6px 8px", sm: "6px 10px" },
            minHeight: "auto",
          }}
        >
          <Grid container spacing={1} alignItems="center" wrap="nowrap">
            <Grid
              item
              xs={4}
              sm={4}
              md={4}
              lg={3}
              xl={3}
              sx={{
                paddingRight: "8px",
              }}
            >
              <Typography
                sx={{
                  fontWeight: 600,
                  fontFamily: "Roboto, sans-serif",
                  lineHeight: 1.4,
                  wordBreak: "break-word",
                }}
              >
                {item?.LABEL}
              </Typography>
            </Grid>
            <Grid
              item
              sx={{
                width: "auto",
                minWidth: "20px",
                flexShrink: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <Typography
                sx={{
                  fontWeight: 600,
                  fontFamily: "Roboto, sans-serif",
                }}
              >
                :
              </Typography>
            </Grid>
            <Grid
              item
              xs={true}
              sx={{
                paddingLeft: { xs: "6px", sm: "8px" },
                textAlign:
                  item?.LABEL === "Hold balance" || item?.LABEL === "Limit"
                    ? "right"
                    : "left",
              }}
            >
              <Typography
                sx={{
                  fontFamily: "Roboto, sans-serif",
                  lineHeight: 1.4,
                  wordBreak: "break-word",
                }}
              >
                {item?.LABEL === "Hold balance" || item?.LABEL === "Limit"
                  ? Number(item?.VALUE ?? 0)?.toFixed(2)
                  : item?.VALUE || "-"}
              </Typography>
            </Grid>
          </Grid>
        </Grid>
      ))}
    </Grid>
  );
};

export default SimpleType;
