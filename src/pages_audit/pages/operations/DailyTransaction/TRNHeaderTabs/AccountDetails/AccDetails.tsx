import React, { useContext, useEffect, useMemo, useState } from "react";
import Carousel from "react-multi-carousel";
import "react-multi-carousel/lib/styles.css";
import { Card, CardContent, Grid, Typography } from "@mui/material";
import { makeStyles } from "@mui/styles";
import "./accDetails.css";
import { AuthContext } from "pages_audit/auth";
import {
  GradientButton,
  formatCurrency,
  getCurrencySymbol,
  usePropertiesConfigContext,
} from "@acuteinfo/common-base";
import { DailyTransTabsWithDialog } from "../DailyTransTabs";
import { getOccupiedHeight } from "../dynamicDailyTransTabs/dynamicDailyTranTabs";

const useStyles = makeStyles(() => ({
  cardLabel: {
    fontWeight: "bold",
    fontSize: "12px",
  },
}));

const cardDimensions = {
  superLargeDesktop: { breakpoint: { max: 4000, min: 3000 }, items: 2 },
  desktop: { breakpoint: { max: 3000, min: 1024 }, items: 3 },
  tablet: { breakpoint: { max: 1024, min: 464 }, items: 2 },
  mobile: { breakpoint: { max: 464, min: 0 }, items: 1 },
};

interface AccDetailsProps {
  cardsData: any[];
  hideCust360Btn?: boolean;
  occupiedHeight?: any;
  screenFlag?: string;
}

export const AccDetails: React.FC<AccDetailsProps> = ({
  cardsData = [],
  hideCust360Btn = false,
  occupiedHeight,
  screenFlag,
}) => {
  const classes = useStyles();
  const { currencyFormat, decimalCount } = usePropertiesConfigContext();
  const { authState } = useContext(AuthContext);

  const [isOpenCust360, setIsOpenCust360] = useState(false);
  const [rowsData, setRowsData] = useState<any[]>([]);

  // Get card names and initialize customer data
  useEffect(() => {
    if (!Array.isArray(cardsData) || cardsData.length === 0) return;

    const uniqueNames = Array.from(
      new Set(cardsData.map((item) => item?.CARD_NAME))
    );
    const customerID = cardsData.find(
      (d) => d?.COL_NAME === "CUSTOMER_ID"
    )?.COL_VALUE;
    setRowsData([
      {
        data: {
          COMP_CD: authState?.companyID,
          A_FLAG: "",
          BRANCH_CD: "",
          ACCT_TYPE: "",
          ACCT_CD: "",
          CUSTOMER_ID: customerID ?? "",
        },
      },
    ]);
    setCardNames(uniqueNames);
  }, [cardsData]);

  const [cardNames, setCardNames] = useState<string[]>([]);

  const categorizedCards = useMemo(() => {
    const groups: Record<string, any[]> = {};
    cardsData.forEach((item) => {
      if (!groups[item.CARD_NAME]) groups[item.CARD_NAME] = [];
      groups[item.CARD_NAME].push(item);
    });
    return groups;
  }, [cardsData]);

  const style = useMemo(() => {
    if (!occupiedHeight) return {};
    const newOccupiedHeight = getOccupiedHeight(
      occupiedHeight,
      screenFlag,
      "ACCOUNT"
    );
    const offset = screenFlag === "ACCTINQ" ? 105 : 55;
    return {
      minHeight: `calc(100vh - ${
        parseInt(newOccupiedHeight.min, 10) - offset
      }px)`,
      maxHeight: `calc(100vh - ${
        parseInt(newOccupiedHeight.max, 10) - offset
      }px)`,
    };
  }, [occupiedHeight, screenFlag]);

  const renderValue = (field: any) => {
    const { COMPONENT_TYPE, ENABLE_BLINK, FORE_COLOR, COL_VALUE, CURRENCY_CD } =
      field;

    const styleProps: React.CSSProperties = {
      color: FORE_COLOR || undefined,
      fontWeight: FORE_COLOR || ENABLE_BLINK === "Y" ? "bold" : undefined,
      animation: ENABLE_BLINK === "Y" ? "blinkingText 1s infinite" : undefined,
      ["--dynamic-color" as any]: FORE_COLOR || "black",
    };

    if (COMPONENT_TYPE === "amountField") {
      const formattedValue = formatCurrency(
        parseFloat(COL_VALUE),
        getCurrencySymbol(CURRENCY_CD),
        currencyFormat,
        decimalCount
      );
      return <span style={styleProps}>{formattedValue}</span>;
    }

    return (
      <span style={styleProps}>
        {COL_VALUE}
        {!hideCust360Btn && field?.COL_NAME === "CUSTOMER_ID" && (
          <GradientButton
            style={{ height: "1.5rem", marginLeft: "0.5rem" }}
            onClick={() => setIsOpenCust360(true)}
          >
            Customer 360
          </GradientButton>
        )}
      </span>
    );
  };

  const handleClose = () => setIsOpenCust360(false);

  return (
    <div key="accountDetailsMainDiv" style={style}>
      {cardNames.length > 0 ? (
        <Carousel responsive={cardDimensions} className="custom-carousel">
          {cardNames.map((name) => {
            const fields = categorizedCards[name] || [];
            const isOdd = fields.length % 2 !== 0;

            return (
              <Card key={name} id="cardContainer" style={style}>
                <CardContent>
                  <Grid container spacing={1}>
                    {fields.map((field, idx) =>
                      field?.COMPONENT_TYPE === "hidden" ? null : (
                        <Grid
                          item
                          xs={6}
                          key={idx}
                          sx={{
                            overflowWrap: "break-word",
                            borderBottom: "1px solid var(--theme-color4)",
                            paddingBottom: "4px",
                          }}
                        >
                          <Typography className={classes.cardLabel}>
                            {field?.COL_LABEL}
                          </Typography>
                          <Typography sx={{ fontSize: "12px" }}>
                            {renderValue(field)}
                          </Typography>
                        </Grid>
                      )
                    )}
                    {isOdd && (
                      <Grid
                        item
                        xs={6}
                        sx={{ borderBottom: "1px solid var(--theme-color4)" }}
                      />
                    )}
                  </Grid>
                </CardContent>
              </Card>
            );
          })}
        </Carousel>
      ) : (
        <Card id="cardContainer" style={style}>
          <div style={{ paddingTop: "10%" }} />
        </Card>
      )}

      {isOpenCust360 && (
        <DailyTransTabsWithDialog
          handleClose={handleClose}
          rowsData={rowsData}
          setRowsData={setRowsData}
          occupiedHeight={occupiedHeight}
          screenFlag={"CUST360"}
          isViewGrid={true}
          isShowFilterButton={true}
        />
      )}
    </div>
  );
};
