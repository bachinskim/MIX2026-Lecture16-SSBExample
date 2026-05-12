/**
 * Reshape a 1D array into a 3D array.
 * @param {Array} arr - The flat 1D array.
 * @param {number} dim1 - Size of first dimension.
 * @param {number} dim2 - Size of second dimension.
 * @param {number} dim3 - Size of third dimension.
 * @returns {Array} 3D array.
 */
function reshape1Dto3D(arr, dim1, dim2, dim3) {
  if (!Array.isArray(arr)) {
    throw new TypeError("Input must be an array.");
  }
  if (dim1 * dim2 * dim3 !== arr.length) {
    throw new Error(
      `Dimensions ${dim1}×${dim2}×${dim3} do not match array length ${arr.length}.`,
    );
  }

  const result = [];
  let index = 0;

  for (let i = 0; i < dim1; i++) {
    const layer = [];
    for (let j = 0; j < dim2; j++) {
      const row = [];
      for (let k = 0; k < dim3; k++) {
        row.push(arr[index++]);
      }
      layer.push(row);
    }
    result.push(layer);
  }
  return result;
}

function extractLabels(ssbObject) {
  let dataIDs = ssbObject.id;
  let labels = [];
  for (let idIndex = 0; idIndex < dataIDs.length; idIndex++) {
    console.log(dataIDs[idIndex]);
    let labelsNames = ssbObject.dimension[dataIDs[idIndex]].category.label;
    let labelsIndex = ssbObject.dimension[dataIDs[idIndex]].category.index;
    let labelsTemp = new Array(labelsIndex.length).fill(0);
    for (index in labelsIndex) {
      labelsTemp[labelsIndex[index]] = labelsNames[index];
    }
    labels.push(labelsTemp);
  }
  return labels;
}

// Example usage:
// const flatArray = [1, 2, 3, 4, 5, 6, 7, 8];
// const reshaped = reshape1Dto3D(flatArray, 2, 2, 2);

// console.log(JSON.stringify(reshaped));
// // Output: [[[1,2],[3,4]],[[5,6],[7,8]]]

let url = `https://data.ssb.no/api/pxwebapi/v2/tables/14484/data?lang=en&outputFormat=json-stat2&valuecodes[Tid]=2023,2024&valuecodes[HusholdType]=*&valuecodes[ContentsCode]=InntSkattFast,InntSkattIndex,AntallHushold&heading=Tid,ContentsCode&stub=HusholdType`;
fetch(url)
  .then((response) => response.json())
  .then((data) => {
    console.log(data);
    let labels = extractLabels(data);
    console.log(labels);
    reshapedData = reshape1Dto3D(
      data.value,
      data.size[0],
      data.size[1],
      data.size[2],
    );
    console.log(reshapedData);
    let chart = createChart(reshapedData[0][1], "2024", labels[2]);
  });

function createChart(seriesData, seriesName, labels) {
  let chart = Highcharts.chart("container", {
    chart: {
      type: "bar",
    },
    title: {
      text: "Historic World Population by Region",
    },
    subtitle: {
      text:
        "Source: <a " +
        'href="https://en.wikipedia.org/wiki/List_of_continents_and_continental_subregions_by_population"' +
        'target="_blank">Wikipedia.org</a>',
    },
    xAxis: {
      categories: labels,
      title: {
        text: null,
      },
      gridLineWidth: 1,
      lineWidth: 0,
    },
    yAxis: {
      min: 0,
      title: {
        text: "Population (millions)",
        align: "high",
      },
      labels: {
        overflow: "justify",
      },
      gridLineWidth: 0,
    },
    tooltip: {
      valueSuffix: " millions",
    },
    plotOptions: {
      bar: {
        borderRadius: "50%",
        dataLabels: {
          enabled: true,
        },
        groupPadding: 0.1,
      },
    },
    legend: {
      layout: "vertical",
      align: "right",
      verticalAlign: "top",
      x: -40,
      y: 80,
      floating: true,
      borderWidth: 1,
      backgroundColor: "var(--highcharts-background-color, #ffffff)",
      shadow: true,
    },
    credits: {
      enabled: false,
    },
    series: [
      {
        name: seriesName,
        data: seriesData,
      },
    ],
  });
  return chart;
}
