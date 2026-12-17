import { useState, useEffect } from "react";
import {
  Box,
  Button,
  Card,
  Grid,
  Group,
  Badge,
  Stack,
  Text,
  Title,
  ThemeIcon,
  ActionIcon,
  Loader,
  Center
} from "@mantine/core";

import {
  IconPackage,
  IconStack2,
  IconBuildingFactory,
  IconScan,
  IconArrowsLeftRight,
  IconPlayerPlay,
  IconPlayerStop,
  IconCircleDot,
  IconArrowLeft,
} from "@tabler/icons-react";
import {useAsyncHandler} from "./mantine-util.jsx";

const programs = [
  {
    id: "pick",
    name: "Pick & Place",
    description: "Transfer workpieces",
    icon: IconPackage,
    details: `This program picks up workpieces from the input station and transfers them to the output station.

The robot uses its gripper to collect each workpiece, moves it along a predefined path and places it at the destination.

Make sure both stations are loaded correctly before starting.

Estimated cycle time: 8 seconds.`,
  },
  {
    id: "pallet",
    name: "Palletizing",
    description: "Stack products",
    icon: IconStack2,
    details: `This program automatically stacks products on a pallet.

The robot follows a predefined stacking pattern and places each product in the correct position.

Make sure the pallet is correctly positioned before starting.`,
  },
  {
    id: "machine",
    name: "Machine Tending",
    description: "Load machine",
    icon: IconBuildingFactory,
    details: `This program loads and unloads a machine.

The robot collects raw material, loads the machine and retrieves finished parts.`,
  },
  {
    id: "quality",
    name: "Quality Check",
    description: "Inspect products",
    icon: IconScan,
    details: `This program moves workpieces through an inspection station for quality control.`,
  },
  {
    id: "sorting",
    name: "Sorting",
    description: "Sort components",
    icon: IconArrowsLeftRight,
    details: `This program sorts components according to their assigned category.`,
  },
  {
    id: "demo",
    name: "Demo",
    description: "Demonstration",
    icon: IconPlayerPlay,
    details: `A demonstration program showcasing the robot's movement capabilities.`,
  },
];

export default function ProgramSelector({dobot}) {
  const [selected, setSelected] = useState(null);
  const [screen, setScreen] = useState("loading");
  const [running, setRunning] = useState(false);

  const program = programs.find(p => p.id === selected);
  //console.log(program);
  const ProgramIcon = program?.icon;

  async function refresh() {
    let status=await dobot.getStatus();

    if (status.status=="running") {
      setScreen("details");
      setRunning(true);
      setSelected(programs[status.program].id);
    }

    if (status.status=="ready") {
      setRunning(false);
      if (screen=="loading")
        setScreen("list")
    }

    return status;
  }

  useEffect(()=>{
    refresh();
  },[]);

  let startHandler=useAsyncHandler(async ()=>{
    let selectedIndex=programs.findIndex(p => p.id === selected);
    await dobot.start(selectedIndex);
    await refresh();
  });

  let stopHandler=useAsyncHandler(async ()=>{
    await dobot.stop();
    let status=await refresh();
    if (status.status!="running")
      setScreen("list")
  });

  function continueToProgram() {
    if (!selected) return;
    setScreen("details");
  }

  function goHome() {
    if (running) return;
    setScreen("list");
  }

  return (
    <Box
      w={640}
      h={480}
      bg="#101522"
      c="white"
      style={{
        overflow: "hidden",
        position: "relative",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* TOP BAR */}
      <Box
        p={16}
        style={{
          flexShrink: 0,
          zIndex: 2,
          background: "#151E2D",
          boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
        }}
      >
        <Group justify="space-between">
          <Group gap="sm">
            {screen === "details" && (
              <ActionIcon
                variant="subtle"
                color="white"
                size="lg"
                onClick={goHome}
                disabled={running}
              >
                <IconArrowLeft size={22} />
              </ActionIcon>
            )}

            <Box>
              <Title order={2} c="white">
                {screen === "list" ? "ROBOT PROGRAMS" : program?.name}
              </Title>
              <Text size="xs" c="#8996AA">
                DOBOT CR30 · PROGRAM SELECTOR
              </Text>
            </Box>
          </Group>

          <Badge
            color={running ? "blue" : "green"}
            size="lg"
            variant="light"
          >
            <Group gap={5}>
              <IconCircleDot size={12} />
              {running ? "RUNNING" : "ROBOT READY"}
            </Group>
          </Badge>
        </Group>
      </Box>

      {/* MIDDLE CONTENT */}
      <Box
        key={screen}
        className={`program-screen program-screen-${screen}`}
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: "auto",
          overflowX: "hidden",
        }}
        p={16}
      >
        {screen === "loading" && <>
          <Center h="100%">
            <Loader color="grey" mx="auto"/>
          </Center>
        </>}

        {/* PROGRAM LIST */}
        {screen === "list" && (
          <Stack gap={12}>
            <Group justify="space-between">
              <Text c="white" fw={600}>
                Choose a program
              </Text>
              <Text size="xs" c="#8996AA">
                {programs.length} PROGRAMS
              </Text>
            </Group>

            <Grid gutter={10}>
              {programs.map(p => {
                const Icon = p.icon;
                const active = selected === p.id;

                return (
                  <Grid.Col span={4} key={p.id}>
                    <Card
                      h={145}
                      p={10}
                      radius="md"
                      bg={active ? "#233D65" : "#202A3A"}
                      withBorder
                      style={{
                        borderColor: active ? "#60A5FA" : "#344154",
                        borderWidth: active ? 2 : 1,
                        cursor: "pointer",
                        transition: "background 150ms, border-color 150ms",
                      }}
                      onClick={() => setSelected(p.id)}
                    >
                      <Stack gap={6}>
                        <ThemeIcon
                          size={55}
                          radius="md"
                          color={active ? "blue" : "dark"}
                          variant="filled"
                        >
                          <Icon size={30} />
                        </ThemeIcon>

                        <Text c="white" fw={600} size="sm">
                          {p.name}
                        </Text>

                        <Text size="xs" c="#AAB6C7">
                          {p.description}
                        </Text>

                        {active && (
                          <Badge color="blue" size="xs">
                            SELECTED
                          </Badge>
                        )}
                      </Stack>
                    </Card>
                  </Grid.Col>
                );
              })}
            </Grid>
          </Stack>
        )}

        {/* PROGRAM DETAILS */}
        {screen === "details" && program && (
          <Stack gap="md">
            <Group align="center" gap="md">
              <ThemeIcon
                size={76}
                radius="lg"
                color="blue"
                variant="filled"
              >
                <ProgramIcon size={42} />
              </ThemeIcon>

              <Box>
                <Title order={2} c="white">
                  {program.name}
                </Title>
                <Text size="sm" c="#AAB6C7">
                  {program.description}
                </Text>
              </Box>
            </Group>

            <Box
              p="md"
              bg="#202A3A"
              style={{ borderRadius: 8 }}
            >
              <Text fw={600} c="white" mb="xs">
                PROGRAM INFORMATION
              </Text>

              <Text
                c="#C2CCDA"
                size="sm"
                style={{ whiteSpace: "pre-line" }}
              >
                {program.details}
              </Text>
            </Box>

            {running && (
              <Group gap="xs">
                <IconCircleDot color="#34D399" size={16} />
                <Text c="#34D399" size="sm" fw={600}>
                  Program is currently running
                </Text>
              </Group>
            )}
          </Stack>
        )}
      </Box>

      {/* BOTTOM BAR */}
      <Box
        p={16}
        style={{
          flexShrink: 0,
          zIndex: 2,
          background: "#151E2D",
          boxShadow: "0 -4px 12px rgba(0,0,0,0.4)",
        }}
      >
        {screen === "list" && (
          <Group justify="space-between">
            <Box>
              <Text size="xs" c="#9AA9BD">
                {program ? "SELECTED PROGRAM" : "ROBOT STATUS"}
              </Text>
              <Title order={3} c="white">
                {program?.name || "Ready"}
              </Title>
            </Box>

            <Button
              size="xl"
              color="blue"
              disabled={!selected}
              rightSection={<IconPlayerPlay size={22} />}
              onClick={continueToProgram}
            >
              CONTINUE
            </Button>
          </Group>
        )}

        {screen === "details" && !running && (
          <Group justify="space-between">
            <Box>
              <Text size="xs" c="#9AA9BD">
                SELECTED PROGRAM
              </Text>
              <Title order={3} c="white">
                {program?.name}
              </Title>
            </Box>

            <Button
              size="xl"
              color="blue"
              leftSection={<IconPlayerPlay size={22} />}
              {...startHandler}
            >
              START
            </Button>
          </Group>
        )}

        {screen === "details" && running && (
          <Group justify="space-between">
            <Box>
              <Text size="xs" c="#34D399">
                PROGRAM RUNNING
              </Text>
              <Title order={3} c="white">
                {program?.name}
              </Title>
            </Box>

            <Button
              size="xl"
              color="red"
              leftSection={<IconPlayerStop size={22} />}
              {...stopHandler}
            >
              STOP
            </Button>
          </Group>
        )}
      </Box>
    </Box>
  );
}
